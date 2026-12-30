{
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`),
    rnd = (a) => a[(Math.random() * a.length) | 0],
    clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const num = (n) => {
    n = Math.floor(n);
    // always rounded down: 99,960 must not look like 100k when that is the price
    return n < 1e4 ? n.toLocaleString('en') : n < 1e5 ? (Math.floor(n / 100) / 10).toFixed(1) + 'k' : n < 1e6 ? Math.floor(n / 1e3) + 'k' : (Math.floor(n / 1e4) / 100).toFixed(2) + 'm';
  };
  const SP = Object.fromEntries(SPECIALS.map((d) => [d.id, d])),
    D = Object.fromEntries([...DISHES, ...GRANS, ...SPECIALS].map((d) => [d.id, d])),
    PROJECT = Object.fromEntries(PROJECTS.map((p) => [p.id, p])),
    REG = Object.fromEntries(FRIENDS.map((r) => [r.id, r])),
    STF = Object.fromEntries(STAFF.map((s) => [s.id, s])),
    CLO = Object.fromEntries(CLOTHES.map((c) => [c.id, c]));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    KEY = 'rosies-cafe-1',
    CAFE = "Rosie's Cafe",
    YOU = 'Rosie', // her name, until she picks another
    today = () => {
      const d = new Date();
      return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    };
  // A clean start: a save from an earlier round is put aside (never deleted) and a new one begins. Raise it to do that again.
  const ROUND = 2,
    current = (o) => {
      if (o.round === ROUND || location.hash === '#test') return true;
      try {
        localStorage.setItem(KEY + '-before-' + ROUND, JSON.stringify(o));
      } catch {}
      return false;
    };
  const STEPS = [1, 12, 32, 70]; // friendship needed for each part of a story

  /* ---------- saved game ---------- */
  const fresh = () => ({
    v: 1,
    round: ROUND,
    name: CAFE,
    coins: 0,
    total: 0,
    season: FIRST,
    you: YOU, // can be changed in front of the mirror
    winter: 1, // this save knows that the year begins in winter
    dayIn: 0,
    year: 0,
    hearts: 0,
    dish: { coffee: 1, biscuit: 1 },
    menu: ['coffee', 'biscuit'], // what the cafe serves, four at most
    own: { kettle1: 1, jar1: 1 },
    staff: {},
    shift: {},
    clothes: { kerchief: 1, teal: 1 },
    hat: null,
    me: null, // how you look: see mirror.js
    saw: {}, // what you could pay for and have looked at: no more red dots for that
    known: {}, // decor that has lain before you in a shop (1), or waits in its box since you bought it (2)
    mirror: 0, // 1 once you have said who you are
    top: 'teal',
    feet: null,
    back: null,
    face: null,
    cloths: { none: 1 },
    cloth: 'none',
    tset: 'pine', // which tables and chairs, and the sets you own
    cset: 'pine',
    tsets: { pine: 1 },
    csets: { pine: 1 },
    seats: {}, // bigger tables: { which: how many it seats }
    extra: 0, // tables that came on top of those in UPGRADES: the bigger ones
    owed: 0, // small tables that bigger ones once took the place of: they come back (giveBack)
    walls: { cream: 1 },
    wall: 'cream',
    floors: { oak: 1 },
    floor: 'oak',
    benchs: { crates: 1 }, // what the counters are made of (COUNTERS)
    bench: 'crates',
    places: {}, // moved tables: [x, z] with an optional third value for quarter turns
    laid: 1, // the first table begins in the middle of the room
    things: {}, // furniture you own (DECOR)
    design: {}, // completed café book pages
    decor: [...Fittings.windows(0), Fittings.step(0)], // and where it stands: { id, x, z, r: quarter turns, or which wall }, on a shelf also s: which, i: which place
    winAt: 0, // the size of the cafe when its first windows were put there
    now: 0, // how much of today has gone
    till: 0, // gross café earnings today
    paidTill: 0, // part already in the purse when resuming an older day
    owe: 0,
    mid: 0, // saved while the cafe was open: whoever closes the game then left guests sitting
    lent: [-1, 0], // Finlo's rod: which day, and how many casts it had
    dawn: { pts: {}, got: {}, served: 0, crew: {}, shone: 0, n: 0, glad: 0, just: 0 }, // how things stood this morning, what you gathered since, and who worked; shone: a clean cafe has been paid for today; guests seen off today, how happy all together, and how many perfect plates
    best: 0, // the best day so far
    bestHand: 0, bestStreak: 0, // personal records from here on, separate from the rush bonus
    pace: 1,
    met: {},
    told: {},
    pts: {},
    finds: {},
    fish: {}, // caught: { id: { n: how many, best: cm } }
    creel: {}, // caught and not sold yet: { id: [how many, coins for all of them] }
    junk: {},
    baitOn: 0, // the bait on the hook, one of those you own
    finlo: 0, // the fisherman: 1 moved in, 2 has tasted your cooking, 3 has taught you and opened his shop
    contest: null, // the last one: { day, mine: cm, R: [[who, cm] x 3], place }
    cups: 0,
    gems: {}, // treasures: { id: the day you got it }
    feast: -1, // the last festival you saw to the end
    ecl: { day: -1, n: 0 }, // the last eclipse you watched, and how many
    gig: { day: -1, n: 0, hum: -1, keys: 0 }, // Rory’s concerts: the last evening you went, how many, the day after one, and whether you have seen a guest at the piano
    snap: { got: 0, n: 0, day: -1, id: '', done: [], paid: -1 }, // the camera: yours yet, photos taken, today's wish and which one, wishes granted, the last day one was
    metal: { got: 0, on: 0, day: -1, done: [], dry: 0, n: 0, last: -1 }, // the metal detector: yours yet, in your hand, which of today's places are dug up, finds without a treasure, all finds, the day of the last treasure
    dug: { day: -1, dry: 0 }, // the last day you dug, and how often there was no treasure since
    bond: {}, // friends: { did: day you last did their thing, gave: day of the last present, knows: { present: 0..3 } }
    stars: {}, // pictures found in the night sky
    wish: -1, // day of the last falling star
    fountain: { day: -1, n: 0, miss: 0, last: '', seen: {} }, // coins thrown in, quiet ones in a row, what has come of it
    boon: -1, // a lucky day: everything earns half as much again
    wet: {}, // plants in the cafe: the day each was last watered
    bin: 0, // what is in the cafe's bin
    letter: null, // from Pell: { to, day }
    next: Tomorrow.fresh(), // what waits for another real day (tomorrow.js)
    sights: { seen: {}, last: -9 }, // small moments around town (sights.js): the day you first saw each, and the last of those days
    oom: { n: 0, last: -9, hi: -1 }, // how far Oom has woken (oom.js), the day of the last step, and the day you last said hello
    gran: { hello: 0, clue: -1, found: {}, last: 0, home: 0, post: -1 }, // her first letter, the last postcard, the recipes found and the day of the last one, whether she came back, and the day of the last letter
    care: { full: 0, sip: -1, food: { kib: 5 }, toys: {}, toy: null, beds: {}, bed: null, wear: {}, on: {}, love: {}, did: {} }, // pets: full until (days), last day with water, meals left, what each wears and how fond it is of you
    nest: { wall: 'cream', floor: 'oak', size: 0, put: Nest.FIRST, fit: 1 }, // your own house: put is what stands where
    xp: 0,
    made: {},
    tool: Object.fromEntries(Object.keys(TOOLS).map((id) => [id, TOOLS[id].from])),
    pets: {},
    pet: null, // the one that walks with you
    town: {},
    task: {},
    served: 0,
    perfect: 0,
    seenRain: false,
    gift: { n: 0, last: '' },
    arms: [], // wrapped presents you carry, three at most
    boxes: 0,
    why: [[], []], // what each parcel still to be opened was for, oldest first: the plain ones, the golden ones; 'picture|words'
    gold: 0,
    pity: 0,
    last: Date.now(),
    started: false,
    special: null,
    study: null, // the recipe being found out, in real time (study.js)
    nextRecipe: 0, // earliest morning for the next research offer (zero based)
    studied: 0, // and how many there have been
    bag: { fruit: 0, ground: 0, shell: 0, wood: 0, fish: 0, honey: 0 },
    batch: {}, // seasonal specials that are cooked: { which: how many plates are left }
    taken: [],
    part: {}, // trees and logs left half done today: { which: what is still on it }
    chatted: [],
    lamps: { day: -99, by: [], moan: -1, said: -1 }, // the first street lamps: when, who has thanked you, who grumbled last
    errand: null,
    here: { pell: 1 }, // who has moved in
    guest: Gossip.fresh(), // who has looked in, and what they told each other (guests.js)
    moved: 0, // the last day somebody did
    bank: { in: 0, due: 0, at: 0, pig: 0, made: 0 }, // Penny's: what is in the pig, what has grown and not been paid in, since when (0: no account yet), which pig, all it ever earned
    bar: ['kettle1', 'jar1', '', ''], // what stands on the counter, place by place
    tint: {}, // the colours you gave them
    hints: {}, // what the pointing hand has shown already
  });
  const XP_TO = [0, 0]; // XP_TO[l] = all the xp it takes to reach level l
  for (let l = 1; l < LEVEL_MAX; l++) XP_TO.push(XP_TO[l] + LEVEL_XP(l));
  let lastSeen = 0,
    wrote = null, // the save as this tab last saw it
    hudWas = '', // what the strip along the top was last painted from
    S = fresh(),
    cloud = null,
    cloudReady = false,
    cloudT = 0,
    saveFail = false;
  // From before there was more than a stove: whatever your recipes need stands ready, as good as the stove you had,
  // and there is room for as many dishes at once as there were rings.
  function equip(o) {
    if (o.own.stove4) o.own.stove3 = 1;
    const best = [6, 5, 4, 3, 2].find((n) => o.own['stove' + n]) || 1,
      rings = [0, o.stoves ? 1 : 2, 2, 3, 4, 4, 4][best],
      make = best > 4 ? 3 : best > 2 ? 2 : 1;
    o.own = { ...o.own, stove1: 1 };
    o.dish = { coffee: 1, biscuit: 1, ...o.dish };
    o.menu = o.menu.filter((id) => o.dish[id]);
    for (const id of ['coffee', 'biscuit']) if (o.menu.length < 3 && !o.menu.includes(id)) o.menu.push(id);
    for (const id in o.dish) if (kitOf(id) !== 'stove') o.own[kitOf(id) + make] = 1;
    o.bar = fill([], o);
    const kinds = new Set(o.menu.map(kitOf)),
      ready = () => o.bar.filter((id) => id && kinds.has(Kitchen.BY[id].kit)).length;
    for (const kind of [...kinds, ...kinds, ...kinds]) {
      if (ready() >= rings) break;
      const at = o.bar.indexOf(''),
        more = UPGRADES.find((u) => u.kit === kind && !o.bar.includes(u.id) && (o.own[u.id] || u.make <= Math.max(2, make)));
      if (at < 0 || !more) continue;
      o.own[more.id] = 1;
      o.bar[at] = more.id;
    }
    delete o.stoves;
  }
  // The counter as it should be: only what is yours, each once, one place for each, and always something for every dish on the menu.
  // busy: places where something is cooking, which stay as they are
  function fill(bar, o, busy = []) {
    const n = Room.SLOTS[UPGRADES.filter((u) => u.room && o.own[u.id]).length],
      L = Array.from({ length: n }, (_, i) => (o.own[bar[i]] && bar.indexOf(bar[i]) === i ? bar[i] : '')),
      kind = (id) => id && Kitchen.BY[id].kit,
      need = [...new Set(o.menu.map(kitOf))];
    for (const k of need) {
      if (L.some((id) => kind(id) === k)) continue;
      const mine = UPGRADES.filter((u) => u.kit === k && o.own[u.id]).at(-1);
      if (!mine) continue;
      // an empty place, or something the menu has no use for, or the second of a kind
      let at = L.indexOf('');
      if (at < 0) at = L.findIndex((id, i) => !busy[i] && !need.includes(kind(id)));
      if (at < 0) at = L.findIndex((id, i) => !busy[i] && L.findIndex((q) => kind(q) === kind(id)) < i);
      if (at >= 0) L[at] = mine.id;
    }
    return L;
  }
  // The clock of this device was put back since the game last looked: what takes real time goes on from where it was
  const steady = (o) => {
    const now = Date.now(),
      d = Math.max(0, o.last - now);
    for (const x of [o.study, o.bank]) if (x?.at) x.at = Math.min(x.at - d, now);
    o.last -= d;
  };
  const merge = (o) => {
    Decor.restock(o.things);
    const f = fresh();
    // Saves before the wage system held the till. The next version paid instantly.
    if (o.paidTill === undefined) o.paidTill = o.owe === undefined ? 0 : Math.max(0, o.till || 0);
    o.owe = 0;
    if (o.extra === undefined && o.seats) o.owed = Object.values(o.seats).filter((n) => n > 1).length;
    // a day or a date that was lost is worked out from what is left of the calendar: a cafe never begins again by itself
    const is = (k) => Number.isFinite(o[k]),
      yr = DAYS_PER_SEASON * 4;
    if (!is('total')) o.total = Math.max((o.year || 0) * yr + (o.season || 0) * DAYS_PER_SEASON + (o.dayIn || 0), o.moved || 0, o.gran?.last || 0, o.oom?.last || 0, 0) || 0;
    if (!is('year')) o.year = Math.floor(o.total / yr);
    if (!is('season')) o.season = Math.floor((o.total % yr) / DAYS_PER_SEASON);
    if (!is('dayIn')) o.dayIn = o.total % DAYS_PER_SEASON;
    if (o.total > 0) o.started = true;
    if (!o.you?.trim()) o.you = YOU; // left empty, or from before she had a name
    if (!o.winter && !o.season && !o.year) o.season = FIRST; // begun in the first autumn, when the year still started there
    if (o.baitOn === undefined) o.baitOn = o.tool?.bait || 0;
    if (!o.menu && o.dish) o.menu = [...DISHES, ...GRANS].filter((d) => o.dish[d.id]).sort((a, b) => b.base - a.base).slice(0, 4).map((d) => d.id); // everything used to be on the menu
    if (!o.seats && o.total !== undefined) o.own = { ...o.own, table2: 1 }; // the cafe used to begin with two
    if (o.things?.whale) (o.coins += 190), delete o.things.whale; // the beanbag was taken back
    if (o.decor) o.decor = o.decor.filter((p) => p.id !== 'whale');
    if (o.gran) o.gran = { ...f.gran, ...o.gran };
    if (o.next) o.next = { ...f.next, ...o.next };
    if (!o.guest && o.met) o.guest = { ...f.guest, visits: Object.fromEntries(Object.keys(o.met).map((id) => [id, 9])) };
    if (o.oom) o.oom = { ...f.oom, ...o.oom };
    // from before the town grew: everybody you know lives here already
    if (!o.here) (o.here = { pell: 1, ...(o.total > 0 && { burl: 1, mabel: 1 }), ...o.met, ...(o.finlo && { finlo: 1 }) }), (o.vet = o.total > 0 ? 1 : 0);
    if (o.xp > 0 && !o.pace) {
      // from before the cove slowed down: the same level, and as far into it
      let l = 1,
        x = o.xp;
      while (l < LEVEL_MAX && x >= XP_WAS(l)) x -= XP_WAS(l++);
      o.xp = XP_TO[l] + (l < LEVEL_MAX ? (x / XP_WAS(l)) * LEVEL_XP(l) : 0);
    }
    o.pace = 1;
    // the kitchen used to be there from the start: whoever had it keeps it, with the iron stove and the first rug
    if (!o.bench && (o.total > 0 || o.xp > 0 || o.served > 0)) (o.benchs = { crates: 1, cove: 1 }), (o.bench = 'cove'), (o.own = { ...f.own, ...o.own, hearth: 1, rug0: 1 }), Array.isArray(o.bar) && (o.bar = [...o.bar.filter(Boolean), ...o.bar.filter((x) => !x)]);
    const arranged = !o.laid && (Object.keys(o.places || {}).length > 0 || (o.decor || []).some((p) => Decor.BY[p.id]?.on === 'floor'));
    o.laid = 1;
    const old = o.xp === undefined && (o.total || 0) > 0;
    if (!o.hints && o.total > 0) o.hints = { all: 1 };
    o.dawn ||= { pts: { ...o.pts }, got: {}, served: o.served || 0 };
    o.dawn.crew ||= {};
    const oneStove = !o.bar;
    // windows, doormats and the treasure shelf were built in once: they become pieces, right where they were
    const rooms = UPGRADES.filter((u) => u.room && o.own?.[u.id]).length;
    if (o.winAt === undefined) (o.decor = [...(Array.isArray(o.decor) ? o.decor : []).filter((p) => p?.id !== 'cmat' && !/^cwin/.test(p?.id)), ...Fittings.windows(rooms), Fittings.step(rooms)]), (o.winAt = rooms);
    if (o.nest && !o.nest.fit) {
      const [w, d] = (NESTS[o.nest.size || 0] || NESTS[0]).size;
      if (Array.isArray(o.nest.put)) o.nest.put = [Nest.first(o.nest.size || 0), ...o.nest.put, { id: 'hwin', x: w / 2 - 1.05, z: 0, r: 0 }, { id: 'hmat', x: 0, z: d - 0.62, r: 0 }];
      o.nest.fit = 1;
    }
    for (const k in f) if (o[k] === undefined || (o[k] === null && f[k] !== null)) o[k] = f[k];
    if (oneStove) equip(o);
    if (o.own.table7) o.own.room2 ||= 1; // tables that were bought before there was a room
    if (o.own.table11) o.own.room3 ||= 1; // the same tables that need these rooms in the shop
    // what a later version added, and numbers that were lost (JSON writes them as null)
    for (const k of ['bag', 'tool', 'care', 'nest', 'ecl', 'gig', 'snap', 'metal', 'dug', 'fountain', 'gift', 'lamps', 'bank', 'oom', 'sights', 'gran', 'next', 'guest', 'dawn']) {
      o[k] = { ...f[k], ...o[k] };
      for (const q in f[k]) if (f[k][q] !== null && (o[k][q] === null || typeof o[k][q] !== typeof f[k][q])) o[k][q] = f[k][q];
    }
    for (const k in f) if (typeof f[k] === 'number' ? !Number.isFinite(o[k]) : f[k] && typeof f[k] === 'object' && (typeof o[k] !== 'object' || Array.isArray(f[k]) !== Array.isArray(o[k]))) o[k] = f[k];
    o.coins = Math.max(0, Math.round(o.coins));
    // what names something that does not exist is let go, or the page could not open
    if (typeof o.me !== 'string') o.me = null;
    for (const id in o.staff) STF[id] ? (o.staff[id] = clamp(Math.round(o.staff[id]) || STF[id].skill, 1, 5)) : delete o.staff[id];
    // everybody of a role who works today; there used to be only one of each
    for (const k in o.shift) {
      o.shift[k] = [...new Set([].concat(o.shift[k]))].filter((id) => typeof id === 'string' && o.staff[id] && STF[id].role === k);
      if (!o.shift[k].length) delete o.shift[k];
    }
    if (!CLOTHS.some((c) => c.id === o.cloth)) o.cloth = f.cloth;
    if (!COUNTERS.some((c) => c.id === o.bench)) o.bench = f.bench;
    if (!PETS.some((p) => p.id === o.pet)) o.pet = null;
    if (!D[o.study?.id] || SP[o.study.id]) o.study = null;
    for (const id in o.batch) if (!SP[id] || !(o.batch[id] > 0)) delete o.batch[id];
    o.arms = o.arms.filter((g) => PRESENT[g]).slice(0, 3);
    for (const id in o.bond) BONDS[id] ? (o.bond[id] = { did: -1, gave: -1, ...o.bond[id], knows: { ...o.bond[id]?.knows } }) : delete o.bond[id];
    if (!PET_TOYS.some((x) => x.id === o.care.toy)) o.care.toy = null;
    if (!PET_BEDS.some((x) => x.id === o.care.bed)) o.care.bed = null;
    for (const id in o.care.on) if (!o.care.on[id]) delete o.care.on[id];
    for (const w of Object.values(o.care.on)) for (const k in w) if (!PET_WEAR.some((x) => x.id === w[k] && x.on === k)) w[k] = null;
    // presents of a friend that were on their way when the game was closed
    if (o.told.iris > 1) o.snap.got = 1;
    if (o.told.rusty > 1) o.metal.got = 1;
    if (o.told.bram > 3) o.clothes.captain = 1;
    steady(o);
    if (arranged) {
      // a cafe that somebody has set out stays exactly as it is
      const at = Room.WERE[UPGRADES.filter((u) => u.room && o.own[u.id]).length],
        n = 1 + UPGRADES.filter((u) => u.table && !u.out && o.own[u.id]).length;
      for (let i = 0; i < n && at[i]; i++) o.places[i] ||= [...at[i]];
    }
    if (o.tool.rod < 1 && Object.keys(o.fish).length) o.tool.rod = 1; // caught something before rods were sold
    if (old) {
      // from before cove levels: start at the highest level of anything already owned, and turn recipe levels into stars
      const has = [
        [DISHES, o.dish],
        [UPGRADES, o.own],
        [STAFF, o.staff],
        [CLOTHES, o.clothes],
        [CLOTHS, o.cloths],
      ].flatMap(([L, mine]) => L.filter((x) => mine[x.id]).map((x) => x.lv || 1));
      const l = Math.max(...has, Math.min(12, 1 + (o.total >> 1)));
      o.xp = XP_TO[l];
      for (const id in o.dish) o.made[id] = STAR_AT[Math.min(4, (o.dish[id] / 3) | 0) - 1] || 0;
      for (const k in o.bag) o.bag[k] += 4 * l;
      if (o.pot) o.boxes++;
    }
    if (!o.design || typeof o.design !== 'object' || Array.isArray(o.design)) o.design = {};
    if (!o.sights.seen || typeof o.sights.seen !== 'object' || Array.isArray(o.sights.seen)) o.sights.seen = {};
    for (const id in o.sights.seen) if (!Number.isFinite(o.sights.seen[id])) delete o.sights.seen[id];
    o.why = [0, 1].map((i) => (Array.isArray(o.why?.[i]) ? o.why[i].filter((w) => typeof w === 'string').slice(-60) : []));
    return o;
  };
  // a saved cafe from its text; null when it cannot be read or is from an earlier round
  const readSave = (raw) => {
    try {
      const x = JSON.parse(raw);
      if (x && x.v === undefined && x.coins !== undefined) x.v = 1;
      return x?.v === 1 && (x.round === ROUND || location.hash === '#test') ? merge(x) : null;
    } catch {
      return null;
    }
  };
  try {
    const raw = (wrote = localStorage.getItem(KEY)),
      x = raw && readSave(raw);
    if (x) S = x;
    else if (raw) {
      let old = null;
      try {
        old = JSON.parse(raw);
      } catch {}
      if (old?.v !== 1 || current(old)) {
        // it cannot be read: put it aside, and go on from the newest copy
        try {
          localStorage.setItem(KEY + '-unread', raw);
        } catch {}
        S = (JSON.parse(localStorage.getItem(KEY + '-copies')) || []).map((c) => readSave(c?.save)).filter(Boolean).sort((a, b) => b.last - a.last)[0] || S;
      }
    }
  } catch {}
  lastSeen = S.last;
  // the save when another tab has written it since, or null. A tab that slept or was put away hears nothing of it
  const newer = () => {
    try {
      const is = localStorage.getItem(KEY);
      return is && is !== wrote ? is : null;
    } catch {
      return null;
    }
  };
  function save(now) {
    if (elsewhere) return; // another tab is playing
    hudWas = ''; // something was bought or done: the goal may be another one now
    if (newer()) return void (phase !== 'title' && aside()); // never an old cafe over a newer one
    steady(S);
    S.last = phase === 'title' || phase === 'gift' ? Math.min(lastSeen, S.last) : Date.now(); // not back until the door opens: the honesty jar still counts from then
    if (['morning', 'open', 'evening'].includes(phase)) (S.now = clock / DAY_LEN), (S.mid = +(phase === 'open'));
    try {
      if(phase==='open') S.shiftSave=tableSnapshot();
      else if(phase!=='title'&&!S.mid) delete S.shiftSave;
      const s = JSON.stringify(S);
      localStorage.setItem(KEY, s);
      wrote = s;
      saveFail = false;
    } catch {
      if (Scrapbook.thin() || Photo.thin() || Copies.thin()) return save(now); // disposable prints first, then the oldest photo, then the oldest copy
      if (!saveFail && !cloudReady && phase !== 'title') toast('Couldn’t save. Keep this page open and copy your save code.');
      saveFail = true;
    }
    if (cloudReady && S.started) {
      clearTimeout(cloudT);
      cloudT = setTimeout(push, now ? 0 : 4000);
    }
  }
  // Saved copies: the first save of each of the last three days, and those kept on purpose: the last two, and the cafe that had come furthest
  const Copies = {
    KEY: KEY + '-copies',
    list() {
      try {
        return JSON.parse(localStorage.getItem(this.KEY)).filter((c) => typeof c?.save === 'string');
      } catch {
        return [];
      }
    },
    // the oldest one the game made by itself makes room; false when there is none
    thin() {
      const L = this.list(),
        at = L.findLastIndex((c) => !c.own);
      if (at < 0) return false;
      L.splice(at, 1);
      try {
        localStorage.removeItem(this.KEY);
        if (L.length) localStorage.setItem(this.KEY, JSON.stringify(L));
      } catch {}
      return true;
    },
    put(own) {
      const day = today();
      let L = this.list();
      if (!S.started || (!own && !S.total) || (!own && L.some((c) => !c.own && c.real === day))) return false;
      L.unshift({ name: S.name, day: S.total + 1, at: Date.now(), real: day, own: own ? 1 : 0, save: JSON.stringify(S) });
      const all = L.filter((c) => c.own),
        far = all.slice(2).sort((a, b) => b.day - a.day)[0],
        mine = [...all.slice(0, 2), ...(far ? [far] : [])],
        auto = L.filter((c) => !c.own).slice(0, 3);
      // no room for all of them: the ones the game made by itself go first
      for (const M of own ? [[...mine, ...auto], mine] : [[...mine, ...auto]])
        try {
          localStorage.setItem(this.KEY, JSON.stringify(M));
          return true;
        } catch {}
      return false;
    },
    // before this cafe makes way for another one
    before: () => S.started && S.total > 0 && Copies.put(1),
  };
  // A whole game as text, to paste in another browser or on another phone.
  // Safari forgets what a page inside a page saves as soon as it is closed, and the built-in browsers of other apps do too.
  const Code = {
    now: '',
    forgets: () =>
      !cloudReady &&
      (saveFail || /Instagram|FBAN|FBAV|Snapchat|TikTok|musical_ly/.test(navigator.userAgent) || ((window.top !== window.self || window.boxed) /* boxed: the tests */ && Code.apple())),
    apple: () => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) || (/Safari/.test(navigator.userAgent) && !/Chrom|Android/.test(navigator.userAgent)),
    b64: (u8) => btoa(Array.from(u8, (c) => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    u8: (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
    through: async (u8, by) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(by)).arrayBuffer()),
    // made before it is asked for, because a phone only copies during the tap itself
    async make() {
      const raw = new TextEncoder().encode(JSON.stringify(S));
      this.now = 'KC0' + this.b64(raw) + '.';
      try {
        this.now = 'KC1' + this.b64(await this.through(raw, new CompressionStream('deflate-raw'))) + '.';
      } catch {}
      return this.now;
    },
    // the game in a code, or null when it is not whole
    async read(text) {
      const m = String(text).replace(/\s+/g, '').match(/KC([01])([\w-]{40,})/);
      if (!m) return null;
      try {
        let raw = this.u8(m[2]);
        if (m[1] === '1') raw = await this.through(raw, new DecompressionStream('deflate-raw'));
        // it came from outside: no text in it may turn into a piece of the page
        const x = JSON.parse(new TextDecoder().decode(raw), (k, v) => (typeof v === 'string' ? v.replace(/[<>"]/g, '') : v));
        return x?.v === 1 && x.round === ROUND && x.started ? merge(x) : null;
      } catch {
        return null;
      }
    },
  };
  function copyLabel(c) {
    let coins;
    try { coins = JSON.parse(c.save).coins; } catch {}
    const d = new Date(c.at), time = Number.isFinite(+d) ? d.toTimeString().slice(0, 8) : '';
    return [c.own ? 'Manual' : 'Auto', ago(c.at), time, Number.isFinite(coins) ? coins.toLocaleString('en') + (coins === 1 ? ' coin' : ' coins') : ''].filter(Boolean).join(' · ');
  }
  const ago = (t) => {
    const h = (Date.now() - t) / 36e5;
    return h < 1 ? 'Just now' : h < 24 ? `${Math.floor(h)} ${h < 2 ? 'hour' : 'hours'} ago` : `${Math.floor(h / 24)} ${h < 48 ? 'day' : 'days'} ago`;
  };
  // how you like it, on this device: bigger letters, less battery
  const Look = { big: 0, thrift: 0, hush: 0, full: 0, easy: 0 }; // hush: no sound while an iPhone is in silent mode
  try {
    Object.assign(Look, JSON.parse(localStorage.getItem(KEY + '-look')));
  } catch {}
  const typeSizes = { small: 'Small', medium: 'Medium', big: 'Large' };
  // Older devices stored one flag. Keep it in sync for speech bubbles and older builds.
  if (!Object.hasOwn(typeSizes, Look.textSize)) Look.textSize = Look.big ? 'big' : 'medium';
  function look(k) {
    if (Object.hasOwn(typeSizes, k)) Look.textSize = k;
    else if (k) Look[k] = Look[k] ? 0 : 1;
    Look.big = Number(Look.textSize === 'big');
    document.body.dataset.typeSize = Look.textSize;
    document.body.classList.toggle('bigger', !!Look.big);
    document.body.classList.toggle('plainType', !!Look.plainType);
    Sound.silent(!Look.hush);
    if (k === 'thrift' || (!k && Look.thrift)) Pace.save(!!Look.thrift);
    try {
      localStorage.setItem(KEY + '-look', JSON.stringify(Look));
    } catch {}
  }

  // the whole screen for the game, where the browser allows it: tablets, computers and Android phones, not in a frame and not on an iPhone
  const Full = {
    can: !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,
    get on() {
      return !!(document.fullscreenElement || document.webkitFullscreenElement);
    },
    go(on) {
      const e = document.documentElement,
        f = on ? e.requestFullscreen || e.webkitRequestFullscreen : document.exitFullscreen || document.webkitExitFullscreen;
      if (!Full.can || on === Full.on) return;
      try {
        f.call(on ? e : document)?.catch?.(() => {});
      } catch {}
    },
  };
  const optOn = (k) => (k === 'mute' ? !Sound.on : k === 'full' ? Full.on : !!Look[k] !== (k === 'hush'));
  // The title and the clock share device preferences. A visit before Play
  // neither starts the audio context nor reads or writes a player's cafe.
  function preferences() {
    const toggle = (k, name, pic, note = '') => `<button class="aim" data-opt="${k}" aria-pressed="${optOn(k)}"><i data-i="icon:${pic}:40"></i><span><h3>${name}</h3>${note ? '<small>' + note + '</small>' : ''}</span><b>${optOn(k) ? 'On' : 'Off'}</b></button>`;
    return `<section class="prefs">${toggle('mute', 'Mute all', 'sound')}${[['music', 'Music', 'emo-note'], ['fx', 'Sounds', 'sound']].map(([k, n, i]) =>
      `<label class="aim"><i data-i="icon:${i}:40"></i><span><h3>${n}<output>${Math.round(Sound[k] * 100)}%</output></h3><input type="range" data-vol="${k}" min="0" max="10" value="${Math.round(Sound[k] * 10)}" aria-label="How loud: ${n}"></span></label>`,
    ).join('')}
      <div class="typeSize" role="group" aria-label="Text size"><h3>Text size</h3>
        ${Object.entries(typeSizes).map(([id,label]) => `<button type="button" data-opt="${id}" aria-pressed="${Look.textSize === id}">${label}</button>`).join('')}
      </div>
      ${toggle('plainType', 'Plain letters', 'book')}
      ${toggle('easy', 'Extra time', 'tray', 'More time to cook and collect dishes. Guests wait longer. Song cues slow down.')}
      ${Pace.fire ? '<p class="none">Fire Lite 2 · ' + World.R.domElement.width + ' × ' + World.R.domElement.height + ' · ' + (Pace.rate() ? Pace.rate() + ' FPS' : 'Measuring…') + '</p>' : ''}
      ${toggle('thrift', 'Save battery', 'moon', Pace.fire ? 'Keep the lighter detail setting on.' : 'Up to 30 frames a second, with less detail and smaller shadows.')}
      ${Full.can ? toggle('full', 'Full screen', 'full') : ''}
      ${Sound.apple ? toggle('hush', 'Sound in silent mode', 'sound') : ''}
    </section>`;
  }
  function updateSound(root) {
    const b = root.querySelector('[data-opt="mute"]');
    if (b) {
      b.setAttribute('aria-pressed', !Sound.on);
      b.querySelector('b').textContent = Sound.on ? 'Off' : 'On';
    }
    $('quick').classList.toggle('muted', !Sound.on);
    $('quick').setAttribute('aria-label', Sound.on ? 'Settings' : 'Settings, sound muted');
  }
  function volumeInput(e) {
    const k = e.target.dataset.vol;
    if (!k) return;
    Sound.volume(k, e.target.value / 10, phase !== 'title');
    e.target.closest('label').querySelector('output').textContent = Math.round(Sound[k] * 100) + '%';
    updateSound(e.currentTarget);
    if (k === 'fx' && phase !== 'title') Sound.play('tink', 3);
  }
  function changePref(k) {
    if (k === 'full') return Full.go(!Full.on);
    if (k === 'mute') {
      const muted = !Sound.on;
      if (!muted) Look.levels = [Sound.music, Sound.fx];
      const [m, f] = Look.levels || [1, 1];
      Sound.volume('music', muted ? m : 0, false);
      Sound.volume('fx', muted ? f : 0, phase !== 'title');
      updateSound($('quickPanel'));
      look();
    } else look(k);
  }
  function quickSettings(k) {
    const d = $('quickPanel'), pane = d.querySelector('main');
    const y = pane.scrollTop;
    pane.innerHTML = preferences();
    icons(pane);
    if (!d.open) d.showModal();
    pane.scrollTop = y;
    if (Object.hasOwn(typeSizes, k)) pane.querySelector('.typeSize').scrollIntoView({block:'nearest',behavior:'instant'});
    if (k) pane.querySelector('[data-opt="' + k + '"]')?.focus({ preventScroll: true });
  }
  $('quickPanel').oninput = volumeInput;
  $('quickPanel').onclick = (e) => {
    const d = $('quickPanel'), b = e.target.closest('[data-opt]');
    if (b) {
      const k = b.dataset.opt;
      changePref(k);
      if (k !== 'full') quickSettings(k);
    } else if (e.target.closest('.go') || e.target === d) d.close();
  };
  $('quickPanel').onclose = () => { if (!$('quickPanel').open) $('quickPanel').querySelector('main').replaceChildren(); };
  $('quick').onclick = () => quickSettings();
  updateSound($('quickPanel'));
  const fullNow = () => {
    $('full').hidden = !Full.can || Full.on;
    if (!document.hidden && !!Look.full !== Full.on) {
      Look.full = Full.on ? 1 : 0;
      look();
    }
    if ($('quickPanel').open) quickSettings('full');
    if (sheetOn && page === 'opt') sheet(page);
  };
  $('full').hidden = !Full.can;
  $('full').onclick = () => Full.go(true);
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => fullNow());

  let pushing = false,
    refused = 0,
    again = false;
  async function push() {
    if (pushing) {
      again = true;
      return;
    }
    pushing = true;
    again = false;
    try {
      await cloud.set({ save: JSON.stringify(S), total: S.total, at: Date.now() });
      refused = 0;
    } catch {
      // a friend with only the link may not write to the cloud: their game lives on their own device
      if (++refused > 2) cloudReady = false;
    }
    pushing = false;
    if (again) {
      again = false;
      push();
    }
  }
  async function connect() {
    // the same cafe on every device this person signs in on
    try {
      const u = await window.claude?.use?.('user'),
        db = await window.claude?.use?.('db'),
        id = await u?.id?.();
      if (!id || !db) return;
      cloud = db.doc('data/users/' + id + '/kettle');
      const s = await cloud.get();
      if (s.metadata?.fromCache) return;
      let x = s.exists ? JSON.parse(s.data().save) : null;
      x = x && current(x) ? merge(x) : null;
      while (Xmas.on) await new Promise((f) => setTimeout(f, 300)); // no question on top of the Christmas card
      if (x && x.total > S.total) {
        if (phase === 'title') {
          S = x;
          delete S.paintSeason;
          lastSeen = S.last;
          cloudReady = true;
          titleText();
          repaint();
        } else
          ask(
            'Found your café!',
            `${x.name}, day ${x.total + 1}.`,
            'Use that one',
            () => {
              Copies.before();
              S = x;
              delete S.paintSeason;
              cloudReady = true;
              asSaved();
              closeAll();
              morning();
            },
            'Keep this one',
            () => {
              cloudReady = true;
            },
          );
      } else cloudReady = true;
    } catch {}
  }

  /* ---------- the bag: shows itself while things fly in ---------- */
  const wings = [], // on the way from the player's hands to the bag, in screen pixels
    wingPic = {},
    bagAt = [40, 180];
  let streak = 0,
    streakT = -99,
    saveSoon = 0,
    bagT = 0,
    bagKind = '';
  function showBag(kind) {
    const e = $('bag');
    bagT = 3.2;
    if (e.hidden) {
      e.hidden = false;
      const r = $('menuBtn').getBoundingClientRect();
      bagAt[0] = r.x + r.width / 2;
      bagAt[1] = r.y + r.height / 2 - 6;
    }
    if (kind !== bagKind) {
      bagKind = kind;
      e.firstChild.replaceChildren(icon('icon', itemPic(kind, S.season), 36));
      e.children[1].textContent = num(S.bag[kind]);
    }
  }
  function tickBag(dt) {
    if (!wings.length && bagT <= 0) return;
    if (Tides.on || $('card').className === 'tide-note') {
      // The item is already in inventory. Dismiss just its flying picture.
      wings.length=0;
      bagT=0;
      $('bag').hidden=true;
      return;
    }
    for (let i = wings.length - 1; i >= 0; i--) {
      const w = wings[i];
      if (!w.t) showBag(w.kind);
      if ((w.t += dt / 0.5) < 1) continue;
      wings.splice(i, 1);
      showBag(w.kind);
      const e = $('bag');
      e.children[1].textContent = num(S.bag[w.kind]);
      e.children[2].style.width = (((streak - 1) % 5) + 1) * 20 + '%'; // five in a row is one extra
      e.classList.toggle('five', w.five);
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
      $('menuBtn').animate?.([{ scale: 1 }, { scale: calm ? 1 : 1.16 }, { scale: 1 }], 220);
    }
    if ((bagT -= dt) <= 0) $('bag').hidden = true;
  }

  /* ---------- money ---------- */
  const stars = (id) => STAR_AT.filter((n) => (S.made[id] || 0) >= n).length;
  const pet = () => PETS.find((p) => p.id === S.pet);
  /* ---------- pets: food, water and love ---------- */
  const today01 = () => S.total + clamp(clock / DAY_LEN, 0, 1),
    fedNow = () => S.care.full > today01(),
    sipNow = () => S.care.sip === S.total,
    welcomeMeal = id => {
      const gift = S.care.welcome?.[id];
      return gift?.day === S.total ? gift : null;
    },
    BED_BONUS = .06,
    LOVE_AT = [4, 12, 28, 55, 95],
    hearts5 = (id) => LOVE_AT.filter((n) => (S.care.love[id] || 0) >= n).length,
    // how much of its perk a pet gives: little when it is hungry or thirsty, more the fonder it is of you and the better it sleeps
    petPower = () => (S.pet ? (fedNow() && sipNow() ? 1 : 0.4) + 0.1 * hearts5(S.pet) + BED_BONUS * PET_BEDS.filter((b) => S.care.beds[b.id]).length : 0);
  const bonus = (k) => PROJECTS.reduce((a, p) => a + (p.bonus === k ? p.each * (S.town[p.id] || 0) : 0), pet()?.perk === k ? pet().each * petPower() : 0) + FRIENDS.reduce((a, r) => a + (BONDS[r.id].bonus === k ? BONDS[r.id].each * (S.told[r.id] || 0) : 0), 0); // from the town projects and the pet at your side
  // how dry a plant is: 0 fine, 1 thirsty after three days, 2 wilting, 3 nearly gone
  // Matching pots drink together. A second pot adds no water chore or extra perk.
  const plantKind = id => Decor.BY[id]?.copyOf || id,
    dryness = (id) => {
      id = plantKind(id);
      if (!Decor.THIRSTY.includes(id) || !S.decor?.some(p => plantKind(p.id) === id)) return 0;
      const n = S.total - (S.wet[id] ??= S.total);
      return n < 3 ? 0 : n < 5 ? 1 : n < 8 ? 2 : 3;
    },
    thirstyPots = () => S.decor.filter(p => dryness(p.id)),
    samePots = p => S.decor.filter(q => plantKind(q.id) === plantKind(p.id)),
    dryPlants = () => thirstyPots().filter((p, i, list) => list.findIndex(q => plantKind(q.id) === plantKind(p.id)) === i);
  const charm = () => 1 + 0.08 * UPGRADES.reduce((a, u) => a + (S.own[u.id] ? u.charm || 0 : 0), 0) + DECOR.reduce((a, d) => a + (S.things[d.id] ? (d.charm || 0) * [1, 1, 0.5, 0][dryness(d.id)] : 0), 0) + bonus('coins') + (S.boon === S.total ? 0.5 : 0);
  const setBonus = () => 1 + 0.05 * TREASURE_SETS.filter((s) => TREASURES.every((t) => t.s !== s.id || S.gems[t.id])).length;
  const weather = () => WEATHER_BY_SEASON[S.season][S.dayIn];
  const nowIs = () => [clock / DAY_LEN, S.season, weather()]; // for fitsNow and timely
  const popular = (d) => d.season === S.season || WEATHER[weather()].likes === d.kind;
  const withOffers = (id, p, special = S.special) => {
    if (popular(D[id])) p *= 1.5;
    if (SP[id] && special === id) p *= 1.4;
    return p;
  };
  const dishBase = id => {
    const d = D[id];
    const p = SP[id] ? avg() * SPECIAL * (1 + STAR_PRICE * stars(id)) : d.base * (1 + STAR_PRICE * stars(id)) * charm() * setBonus() * (1 + GuestBook.current(S).atmosphere * 0.01) * (S.year ? 1.25 : 1);
    return p;
  };
  // Keep the actual bill unrounded until the end. Quote the minimum a
  // guest pays today, including the daily bonus when previewing a special.
  const plateValue = (today, quality, cook = 1) => today * [1, 1.35, 1.9][quality] * cook * FAIR;
  function menuCoins(id, quality = 0) {
    const today = withOffers(id, dishBase(id), id);
    return Math.max(1, Math.round(plateValue(today, quality)));
  }
  const owned = () => [...DISHES, ...GRANS].filter((d) => S.dish[d.id]),
    MENU_MAX = 4,
    onMenu = () => {
      const o = S.menu.filter((id) => S.dish[id]).map((id) => D[id]);
      return o.length ? o : owned().slice(0, 1);
    },
    // the seasonal special that is on today, while there are plates of it
    plated = () => (SP[S.special] && S.batch[S.special] > 0 ? SP[S.special] : null),
    onToday = () => (plated() ? [...onMenu(), plated()] : onMenu()),
    learnt = (id) => {
      S.dish[id] = 1;
      const on = S.menu.length < MENU_MAX && !S.menu.includes(id);
      if (on) S.menu.push(id);
      setBar();
      return on;
    },
    avg = () => {
      const o = onMenu().filter((d) => !SP[d.id]);
      return !o.length ? 5 : o.reduce((a, d) => a + dishBase(d.id), 0) / o.length;
    };
  const tables = () => Math.min(1 + UPGRADES.filter((u) => u.table && !u.out && S.own[u.id]).length, Room.SIZES[UPGRADES.filter((u) => u.room && S.own[u.id]).length][2]) + UPGRADES.filter((u) => u.out && S.own[u.id]).length + S.extra,
    seatsNow = () => Array.from({ length: tables() }, (_, i) => S.seats[i] || 1).reduce((a, b) => a + b, 0),
    // the things on the counter that can make this dish, as places
    kitsFor = (dish) => S.bar.flatMap((id, i) => (id && Kitchen.BY[id].kit === kitOf(dish) ? [i] : [])),
    // is there anything of yours that could make it?
    hasKit = (dish) => UPGRADES.some((u) => u.kit === kitOf(dish) && S.own[u.id]),
    kitWord = (dish) => KIT_NAMES[kitOf(dish)],
    // whatever is on the menu, what it needs comes out of the cupboard by itself
    setBar = () => {
      for (const id in S.dish) if (!hasKit(id)) S.own[kitOf(id) + 1] = 1; // a recipe from a friend comes with what it needs
      S.bar = fill(S.bar, plated() ? { ...S, menu: [...S.menu, S.special] } : S, pans);
      if (phase === 'open') for (const c of folk) if (['walk', 'look', 'order'].includes(c.st) && c.dish && !kitsFor(c.dish).length) c.dish = pickDish(); // they fancy something else after all
    };
  // the bank: a tenth grows on every real day, three days at most until somebody looks in; only what the pig holds counts
  const rate = () => BANK.RATE * (1 + bonus('bank')), // a friend of the banker’s gets a little more
    pigNow = () => PIGS[S.bank.pig],
    grown = () => (S.bank.at ? S.bank.due + Math.min(S.bank.in, pigNow().cap) * rate() * clamp((Date.now() - S.bank.at) / 864e5, 0, BANK.DAYS) : 0);
  function payIn() {
    // what has grown goes into the pig; gives how much that was
    const B = S.bank,
      n = Math.floor(grown() + 1e-6);
    B.due = Math.max(0, grown() - n);
    if (B.at) B.at = Date.now();
    B.in += n;
    B.made += n;
    return n;
  }
  // who is on shift, of one role or of all
  const onShift = (role) => [].concat(S.shift[role] || []),
    working = (id) => onShift(STF[id].role).includes(id),
    comeToWork = (id) => (S.shift[STF[id].role] = [...onShift(STF[id].role).filter((k) => k !== id), id]),
    goHome = (id) => {
      const role = STF[id].role,
        L = onShift(role).filter((k) => k !== id);
      if (L.length) S.shift[role] = L;
      else delete S.shift[role];
    };
  // what guests leave while you are away: most of it in the first hours, a whole night about as much as a good day at the cafe,
  // keepers help, but active service still has the higher ceiling
  const AWAY = 14; // base plates in eight real hours
  function awayPay(h,base=false) {
    const keep = onShift('keep').reduce((n, id) => n + S.staff[id], 0);
    // Begin after the first bedtime payout, just like a fresh launch. A
    // short first shift shouldn't fill the jar faster than serving guests.
    const full = avg() * AWAY;
    const jar = Math.min(full, Math.max(S.best || 0, S.total >= 3 ? avg()*5 : 0));
    return Math.round((jar * (1 - Math.exp(-clamp(h,0,8) / 2.5)) * Math.min(1.7, 1 + (base ? 0 : 0.14 * keep))) / (1 - Math.exp(-8 / 2.5)));
  }
  function earn(n, purse = false) {
    n = Math.round(n);
    if (phase === 'open' && !purse) {
      run.coins += n;
      S.till += n;
    } else S.coins += n;
    hud();
    const c = $('coins');
    c.classList.remove('pop');
    void c.offsetWidth;
    c.classList.add('pop');
  }
  /* materials and costs: a cost is { coins, fruit, ground, shell, wood, fish }, or just a number of coins */
  // in the shop of a friend everything costs a little less
  const dealNow = () => {
    const w = Town.you && Shops.here(Town.you.x) && Shops.theme?.who;
    return w && BONDS[w].bonus === 'deal' ? BONDS[w].each * (S.told[w] || 0) : 0;
  };
  const parts = (cost) => Object.entries(typeof cost === 'number' ? { coins: cost } : cost).filter(([, n]) => n > 0).map(([k, n]) => [k, k === 'coins' ? Math.ceil(n * (1 - dealNow())) : n]),
    have = (k) => (k === 'coins' ? S.coins : S.bag[k] || 0),
    canPay = (cost) => parts(cost).every(([k, n]) => have(k) >= n),
    paid = (cost) => parts(cost).reduce((a, [k, n], i, l) => a + Math.min(1, have(k) / n) / l.length, 0); // 0..1, for bars
  // glad of what you bought: once the paper is down, for it hides you
  let glee = false;
  function hug() {
    const y = Town.you;
    if (glee && y && !y.act && !held.length && !armful(y) && Joys.play(y, 'bought') && Shops.here(y.x)) y.ry = 0; // with your face to us
    glee = false;
  }
  let paidAt = -1e4;
  function pay(cost) {
    const short = parts(cost).find(([k, n]) => have(k) < n);
    if (short) {
      if (short[0] === 'coins' && S.bank.in >= short[1]-S.coins)
        return toast('Withdraw '+exact(short[1]-S.coins)+' from your piggy bank first.', 'icon:pig'+S.bank.pig, 1), false;
      Sound.play('no');
      toast(`${exact(short[1] - have(short[0]))} more${short[0] === 'coins' ? (short[1] - have(short[0]) === 1 ? ' Cove Coin' : ' Cove Coins') : ''}`, `icon:${short[0] === 'coins' ? 'coin' : itemPic(short[0], S.season)}`, 1);
      return false;
    }
    for (const [k, n] of parts(cost)) k === 'coins' ? (S.coins -= n) : (S.bag[k] -= n);
    paidAt = performance.now();
    if (page === 'shelf') sold(UPGRADES.some(u => u.cost === cost && (u.table || u.kit)));
    glee = true;
    if (!sheetOn) hug();
    Sound.play('buy');
    return true;
  }
  const matName = (k) => ({ fruit: 'fruit', ground: 'wild finds', shell: 'shells', wood: 'wood', fish: 'fish', honey: 'honeycombs' })[k];
  const costHtml = (cost) =>
    `<span class="cost${dealNow() && parts(cost).some(([k]) => k === 'coins') ? ' deal' : ''}">${parts(cost)
      .map(([k, n]) => `<b class="${have(k) < n ? 'short' : ''}"><i data-i="icon:${k === 'coins' ? 'coin' : itemPic(k, S.season)}:20"></i>${exact(n)}</b>`)
      .join('')}</span>`;
  // what the step after level n is called
  const toolName = (id, n) => TOOLS[id].names?.[n - TOOLS[id].from] || (n ? `Better ${TOOLS[id].name.toLowerCase()}` : TOOLS[id].name),
    toolTop = (id) => TOOLS[id].from + TOOL_STEPS[id].length,
    toolStep = (id) => TOOL_STEPS[id][S.tool[id] - TOOLS[id].from], // undefined: nothing better exists
    toolNext = (id) => (!TOOLS[id].needs || S.tool[TOOLS[id].needs] > 0) && (!TOOLS[id].shop || S.finlo > 2); // may be bought at all
  const toolFor = (kind) => Object.keys(TOOLS).find((id) => TOOLS[id].for.includes(kind)) || 'basket',
    // how many one pick brings home: the tool's level, plus the matching town project
    haul = (kind) => S.tool[toolFor(kind)] + Math.floor(bonus(kind) + 0.01 + Math.random() * 0.98);
  function gain(kind, n = haul(kind)) {
    S.bag[kind] = (S.bag[kind] || 0) + n;
    S.dawn.got[kind] = (S.dawn.got[kind] || 0) + n;
    bump('gather', n);
    addXp(n * XP.gather);
    return n;
  }
  // a parcel for you, and what it is for: [picture, words]
  function parcelFor(i, t, n = 1, gold = 0) {
    gold ? (S.gold += n) : (S.boxes += n);
    for (let k = 0; k < n; k++) S.why[gold].push(i + '|' + t);
    if (S.why[gold].length > 60) S.why[gold].splice(0, S.why[gold].length - 60);
  }
  // what the next one is for; those from before anybody wrote it down come first
  function whyNext() {
    const g = S.gold > 0 ? 1 : 0,
      L = S.why[g];
    return L.length && L.length >= (g ? S.gold : S.boxes) ? L[L.length - (g ? S.gold : S.boxes)].split('|') : null;
  }
  // one thing picked in town: { n: how many, rare: true if it was a shiny one, worth three and a parcel }. Better tools find more of them.
  const shinyOdds = (kind) => 0.015 * S.tool[toolFor(kind)];
  // Gather shows the shiny ones before they are picked, and says so here; left out, chance decides
  // times: a big fish is worth several
  function harvest(kind, rare = Math.random() < shinyOdds(kind), times = 1) {
    // A borrowed rod works like the first rod here. Finlo's share comes out of the sale, below.
    const n = gain(kind, kind === 'honey' ? 1 : Math.max(1, haul(kind)) * times * (rare ? 3 : 1));
    if (rare) parcelFor('icon:' + itemPic(kind, S.season), 'You found a shiny one');
    return { n, rare };
  }
  // a gift of ingredients: whatever the kitchen has least of
  function gainNeeded(n) {
    const k = onMenu()
      .map((d) => d.uses)
      .sort((a, b) => S.bag[a] - S.bag[b])[0];
    S.bag[k] += n;
    return [k, n];
  }

  /* ---------- cove level ---------- */
  const coveLevel = () => {
    let l = 1;
    while (l < LEVEL_MAX && S.xp >= XP_TO[l + 1]) l++;
    return l;
  };
  const levelPart = () => {
    const l = coveLevel();
    return l === LEVEL_MAX ? 1 : (S.xp - XP_TO[l]) / LEVEL_XP(l);
  };
  const knows = (x) => !x.need || (x.need === 'finlo' ? S.finlo > 2 : !!S.here[x.need]), // somebody in town has to be here for it; Finlo shares his recipes once his shop is open
    open = (x) => (x.lv || 1) <= coveLevel() && knows(x);
  // Start with the two house recipes. Give each new dish time on the menu.
  function recipeMorning() {
    const count = DISHES.filter(d => S.dish[d.id] && !['coffee','biscuit'].includes(d.id)).length;
    return Math.max(S.nextRecipe || 0, 2 + Math.min(count,2) * 3 + Math.max(0,count-2) * 2);
  }
  // Use the same shortlist for the workshop and the recipe book. Keep a
  // purchase visible even if its XP unlocks more recipes or the save is reopened.
  function recipeQueue(skip) {
    const familiar = new Set(Object.keys(S.dish).filter(id => S.dish[id]).map(kitOf));
    const priority = d => d.id === S.kitRecipe ? 0 :
      ['tea','shell'].includes(d.id) ? 1 : hasKit(d.id) && !familiar.has(kitOf(d.id)) ? 2 : 3;
    return DISHES.filter(d => d.id !== skip && !S.dish[d.id] && open(d) &&
      (hasKit(d.id) || UPGRADES.some(u => u.kit === kitOf(d.id) && u.make === 1 && open(u))))
      .sort((a,b) => priority(a) - priority(b));
  }
  function recipeOffers() {
    if (S.study || S.total < recipeMorning()) return [];
    return recipeQueue().slice(0, S.total < 11 ? 1 : 2);
  }
  function firstRecipe(u) {
    return u.make === 1 && recipeOffers().find(d => kitOf(d.id) === u.kit);
  }
  function machineNote(u) {
    const dish = firstRecipe(u);
    return dish ? 'Research ' + dish.name + ' for ' + exact(parts(dish.cost)[0][1]) + ' coins' : u.note;
  }
  function kitAvailable(u, offers) {
    if (!u.kit) return true;
    if (u.make === 1) return (offers || recipeOffers()).some(d => kitOf(d.id) === u.kit);
    const previous = UPGRADES.find(x => x.kit === u.kit && x.make === u.make - 1);
    if (!previous || !S.own[previous.id]) return false;
    // Old saves only recorded dishes served. New purchases start unused.
    return S.usedKits?.[previous.id] ?? Object.keys(S.made).some(id => S.made[id] > 0 && kitOf(id) === u.kit);
  }
  // everything with a cove level, in the one order it unlocks: { kind, id, name, lv, page }
  const UNLOCKS = [
    ...UPGRADES.map((x) => ({ ...x, page: 'cafe' })),
    ...STAFF.map((x) => ({ ...x, page: 'staff' })),
    ...CLOTHES.filter((x) => x.lv).map((x) => ({ ...x, page: 'wear' })),
    ...[...CLOTHS, ...WALLS, ...FLOORS, ...COUNTERS].filter((x) => x.lv).map((x) => ({ ...x, page: 'cafe' })),
    ...TABLES.filter((x) => x.lv).map((x) => ({ ...x, page: 'cafe', pic: 'tset:' + x.id })),
    ...CHAIRS.filter((x) => x.lv).map((x) => ({ ...x, page: 'cafe', pic: 'cset:' + x.id })),
    ...SEATS.map((x) => ({ ...x, id: 'seats' + x.n, page: 'cafe', pic: `seats:${x.n}.pine.pine` })),
    ...DECOR.map((x) => ({ ...x, page: 'decor' })),
    ...HOMEWARE.filter((x) => x.lv).map((x) => ({ ...x, page: 'house' })),
    ...NESTS.filter((x) => x.lv).map((x) => ({ ...x, page: 'house', pic: 'icon:u-room2' })),
    ...PROJECTS.map((x) => ({ ...x, page: 'town' })),
    ...PETS.map((x) => ({ ...x, page: 'pets' })),
    ...Object.keys(TOOLS).flatMap((id) => TOOL_STEPS[id].map((s, i) => ({ id, name: toolName(id, i + TOOLS[id].from), lv: s.lv, page: TOOLS[id].shop || 'cafe' }))),
  ].sort((a, b) => a.lv - b.lv);
  function addXp(n) {
    const was = coveLevel();
    S.xp += n * (1 + bonus('xp'));
    for (let l = was + 1; l <= coveLevel(); l++) {
      const reward = Math.round(avg()*6);
      earn(reward);
      if (phase !== 'open') parcelFor('icon:star', `You reached level ${l}`, 1, l % 10 ? 0 : 1);
      // Don't announce a toaster before the newcomer opens his workshop.
      const u = S.total ? UNLOCKS.filter((x) => x.lv === l && knows(x) && kitAvailable(x)) : [];
      toast(`Level ${l} · +${exact(reward)} coins${phase === 'open' ? ' in the till' : ''}${u.length > 1 ? ' · ' + u.length + ' things unlocked' : u.length ? ' · ' + u[0].name : ''}`, u.length ? picOf(u[0]) : 'icon:star');
      Sound.play('level');
      burst(innerWidth / 2, 90, '#ffd24d', 26);
      const y = Town.you;
      // never with a rod, a tool or plates in the hands
      if (y && (held.length || armful(y) || (y.act && y.act !== 'cheer' && !Joys.is(y.act) && !Moods.is(y.act)) || !Joys.play(y, 'level'))) y.cheer = T + 1.6;
      nav();
    }
    hud();
  }
  const xpPart = (part) => addXp(XP_WAS(Math.min(coveLevel(), LEVEL_MAX - 1)) * part); // a share of the current level
  function served(id) {
    const was = stars(id);
    S.made[id] = (S.made[id] || 0) + 1;
    const now = stars(id);
    if (now === was) return;
    xpPart(XP_PART.star);
    const earned = [D[id].name, 'food:' + id, false, now];
    news.unshift(earned);
    nextNews();
    Sound.play('star');
  }

  /* ---------- finding out a new recipe (study.js) ---------- */
  let lifted = null, // the lid is off in the cafe: { id, t }
    rang = ''; // which one you have been told about
  // you know it from now on: what to say about that
  function studied() {
    const { id } = S.study;
    S.study = null;
    if (S.kitRecipe === id) delete S.kitRecipe;
    S.studied++;
    S.nextRecipe = S.total + (S.total < 6 ? 3 : 2);
    const on = learnt(id);
    xpPart(XP_PART.buy);
    save();
    return { id, on, word: on ? 'It’s on your menu now!' : 'Put it on your menu under Recipes.' };
  }
  const RECIPE_READY = 'Your new recipe is ready!';
  function clearRecipeNotice() {
    rang = S.study?.id;
    news = news.filter(([s]) => s !== RECIPE_READY);
    if ($('toast').textContent.trim() === RECIPE_READY) $('toast').classList.remove('on');
  }
  function studyTick(dt) {
    if (lifted && (lifted.t += dt) > 3.4) lifted = null;
    const s = S.study;
    if (!s || rang === s.id || !Study.done(s) || phase === 'title' || Night.on || busy()) return;
    rang = s.id;
    Sound.play('bell');
    toast(RECIPE_READY, 'icon:tray');
    nav();
  }
  // at the bench in the cafe
  function liftLid() {
    if (!Study.done(S.study)) return;
    clearRecipeNotice();
    const y = Town.you,
      r = studied(),
      e = $('catch'),
      [x, h, z] = Study.AT;
    y.ry = 0.5;
    Joys.play(y, 'found') || gesture(y, 'cheer', 1.4);
    lifted = { id: r.id, t: 0 };
    Sound.play('whoosh');
    later(0.35, () => (Sound.play('level'), Service.pop(Room.OX + x, h + 0.4, z, ['#ffe27a', '#fffaf0', '#ff9fbd'], 12)));
    buzz([18, 40, 34]);
    e.innerHTML = `<i data-i="food:${r.id}:92"></i><span><b>${D[r.id].name}</b><small>${r.word}</small></span><em><i data-i="icon:tray:36"></i>New!</em>`;
    icons(e);
    e.className = 'new';
    e.hidden = false;
    clearTimeout(gemT);
    gemT = setTimeout(() => (e.hidden = true), 5800);
    gemWait = 4.8;
  }
  // and anywhere else: the covered dish on a card
  function lidCard() {
    clearRecipeNotice();
    const d = D[S.study.id];
    jobs = jobs.filter((j) => j.k !== 'lid'); // you were on your way to it: there is only one lid
    card(`<div class="post recipe"><button class="lidded" aria-label="Lift the lid"><i data-i="food:${d.id}:170"></i><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M12 132a88 92 0 0 1 176 0z" fill="#d5e2ea"/><path d="M38 118c4-34 20-54 42-62" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/><circle cx="100" cy="31" r="12" fill="#f2cf7a"/><rect x="4" y="128" width="192" height="13" rx="6.500" fill="#f2cf7a"/></svg></button><h2>What’s under the lid?</h2><small></small></div><button class="go">Lift the lid</button>`);
    nav();
    Sound.play('open');
    let off = false, full = false;
    $('card').onclick = (e) => {
      const b = e.target.closest('.go, .lidded, [data-shelve]');
      if (!b) return;
      if (off) {
        if (b.matches('.lidded')) return;
        Sound.play('tap');
        card();
        if (full && b.matches('[data-swap-new]') && S.dish[d.id] && !S.menu.includes(d.id)) {
          swapIn = d.id;
          return sheet('menu');
        }
        nav();
        return;
      }
      off = true;
      const r = studied(),
        c = $('card');
      c.querySelector('.lidded').classList.add('off');
      c.querySelector('h2').textContent = d.name + '!';
      full = !r.on && !S.menu.includes(r.id);
      c.querySelector('small').textContent = full ? 'Your menu’s full. You can keep the recipe and swap later.' : r.word;
      const action = c.querySelector('.go');
      action.textContent = full ? 'Swap a dish' : 'Lovely!';
      if (full) {
        action.outerHTML = '<div class="two"><button class="go alt" data-shelve>Later</button><button class="go" data-swap-new>Swap a dish</button></div>';
        cardAt = performance.now();
      }
      Sound.play('whoosh');
      later(0.3, () => Sound.play('level'));
      burst(innerWidth / 2, innerHeight * 0.4, '#ffd24d', 40);
      buzz([18, 40, 34]);
      dirty = true;
    };
  }
  // Tap once to read. Tap again for progress and optional ingredients.
  function readWhy(s) {
    if (!Study.readable(s)) return 'Your recipe is ready.';
    if (run?.shut) return 'The café’s closing. You can keep reading tomorrow.';
    if (held.length) return 'Serve your dish, then read the recipe.';
    if (jobs.length > 5) return 'Finish a task to make room for reading.';
    return '';
  }
  function studyRow() {
    const s = S.study;
    if (!s) return '';
    const d = D[s.id],
      ok = Study.done(s),
      n = S.bag[d.uses],
      open = phase === 'open',
      why = open && !ok ? readWhy(s) : '',
      reading = open && jobs.some((j) => j.k === 'read'),
      read = open && !ok && !why,
      left = ok ? '' : `<div class="bar"><i data-part style="width:${Study.part(s) * 100}%"></i></div><b data-left>${Study.countdown(Study.left(s))}</b><small>${s.read ? `${s.read} ${s.read === 1 ? 'page' : 'pages'} read` : 'Keeps going while you’re away.'}</small>`,
      help = !ok && n > 0 ? `<button class="buy alt" data-help="1" aria-label="${Study.boost(s)} with one ${findName(d.uses, 1)}. ${n} left."><i data-i="icon:${itemPic(d.uses, S.season)}:28"></i>Use 1 · <span data-saved>${Study.boost(s)}</span></button>` : '';
    return `<h3 class="sec">${ok ? 'It’s ready!' : 'Recipe research'}</h3><div class="study ${ok ? 'ok' : ''}"><i data-i="${ok ? 'icon:tray' : 'food:' + d.id}:92"></i><span><h3>${ok ? 'Finished researching' : d.name}</h3>${left}</span>
      ${why ? `<small data-studyreason>${why}</small>` : ''}
      ${read ? `<button class="buy" data-read="1"><i data-i="icon:book:26"></i>${reading ? 'Keep reading' : 'Read to speed it up'}</button>` : ''}
      ${ok ? '<button class="buy" data-lid="1">See my recipe</button>' : help}</div>`;
  }
  setInterval(() => {
    const e = sheetOn && page === 'menu' && S.study && $('sheet').querySelector('[data-left]');
    if (!e) return;
    if (Study.done(S.study)) return sheet('menu');
    e.textContent = Study.countdown(Study.left(S.study));
    const saved = $('sheet').querySelector('[data-saved]');
    if (saved && saved.textContent !== Study.boost(S.study)) {
      saved.textContent = Study.boost(S.study);
      saved.closest('button').setAttribute('aria-label', 'Use one from your bag to finish now');
    }
    $('sheet').querySelector('[data-part]').style.width = Study.part(S.study) * 100 + '%';
  }, 1000);

  /* ---------- small jobs ---------- */
  // one for the cafe and one for the town, so the job on screen can always be done where you are
  function newTask(where, i) {
    const L = TASKS.filter((x) => (x.id === 'gather') === (where === 'town') && (x.id !== 'special' || (plated() && S.batch[S.special] >= 3))),
      x = L[i % L.length];
    const firstShift = !S.total && !S.hints.all && !i && x.id === 'serve';
    const n = firstShift ? 4 : Math.round(x.n * (1 + (x.grow * (coveLevel() - 1)) / 6));
    S.task[where] = { i, id: x.id, v: 0, n: x.id === 'special' ? Math.min(n, S.batch[S.special]) : n };
  }
  const taskNow = () => {
    const w = phase === 'open' ? 'cafe' : 'town';
    if (!S.task[w]) newTask(w, 0);
    return S.task[w];
  };
  function bump(id, n = 1) {
    for (const w of ['cafe', 'town']) {
      if (!S.task[w]) newTask(w, 0);
      const k = S.task[w],
        x = TASKS.find((x) => x.id === id);
      if (k.id !== id || k.firstDone) continue;
      k.v = x.current ? n : k.v + n;
      if (k.v < k.n) continue;
      // Leave the first win visible. A second lesson can wait until tomorrow.
      if (w === 'cafe' && !S.total && !S.hints.all && k.i === 0) k.firstDone = 1;
      else newTask(w, k.i + 1);
      // Café work earns till money and experience. Supplies come from
      // gathering, fishing and gifts in town, never an unexplained +2.
      if (w === 'town') {
        const c = Math.round(avg() * 3);
        earn(c);
        toast(`Done! +${num(c)}`, 'icon:coin');
      }
      Sound.play('find');
      xpPart(XP_PART.task);
    }
  }

  /* ---------- state of the day ---------- */
  let phase = 'title',
    walk = false,
    clock = 0,
    run = null,
    folk = [],
    floats = [],
    bits = [],
    loot = [],
    cookT = 0,
    flow = 0,
    sheetOn = false,
    talkOn = false,
    fest = null,
    uid = 0,
    bench = null,
    arrival = null;
  const isNight = () => clock / DAY_LEN > NIGHT_AT;
  // the cafe at work
  let pans = [], // one place for every ring: { c, dish, t, len, turned, flip } or null
    held = [], // plates in your hands: { dish, c, q, m }
    ready = [], // plates waiting on the slate
    jobs = [], // what you were told to do next
    soil = []; // dirt: { id, x, z, k: how far cleaned, tb: which table }
  const NOHAT = { bear: ['sou', 'beret'], hedgehog: ['sou', 'beret', 'straw'], frog: ['beret', 'glasses', 'flower'] }, // ears, spines and eyes that would poke through
    LOOKS = [];
  for (const [sp, cols] of [
    ['cat', ['#f2a65e', '#9aa3b5', '#f3e3cf']],
    ['rabbit', ['#f6ead9', '#c9a58a']],
    ['otter', ['#a9785a']],
    ['bear', ['#b98563', '#f3f0ea']],
    ['fox', ['#ee8a4a']],
    ['frog', ['#93c96b', '#6fb8a8']],
    ['mouse', ['#c9c3d4', '#e6c9a8']],
    ['hedgehog', ['#e9c79f']],
  ])
    for (const col of cols)
      for (const [acc, ac] of [
        ['scarf', '#4aa3a8'],
        ['bow', '#e8566f'],
        ['beret', '#c9506a'],
        ['glasses', '#54403f'],
        ['flower', '#ffa9c2'],
        ['sou', '#ffd24d'],
        ['straw', '#5fa8dc'],
        [null],
      ])
        if (!NOHAT[sp]?.includes(acc)) LOOKS.push({ sp, col, acc, ac });
  const LUCKY = { sp: 'cat', col: '#ffcf4a', acc: 'scarf', ac: '#e8566f', lucky: 1 };

  const RETURN_NOTE = 'Your guests went home. Your money is safe.';
  function morning() {
    const left = phase === 'title' && S.mid;
    const resume=left&&S.shiftSave?.day===S.total&&Array.isArray(S.shiftSave.tables)?S.shiftSave:null; // the page was closed while guests were still sitting there
    phase = 'morning';
    run = toBuild = null; // a day that begins anew, also after Start over, does not go on counting
    $('intro').hidden = true;
    Wish.clear();
    clock = (S.now || 0) * DAY_LEN;
    soil = [];
    outdoors();
    World.newTime = true;
    Cafe.stack(0);
    clearFolk();
    Town.dropStaff(); // from a cafe that was open a moment ago: Start over, Go back, a save code
    floats = [];
    flow = 0;
    showFlow();
    fest = null;
    bench = null;
    queue = [];
    Care.stop();
    Bond.stop();
    careOff();
    delete $('care').dataset.song;
    $('memo').hidden = true;
    pages.length = 0;
    if (reader.open) reader.close();
    wearNow(S);
    if (!S.now&&!resume) {
      // a new day: everything has grown back and washed ashore
      S.taken = [];
      S.part = {};
      S.chatted = [];
    }
    if (weather() === 'rain') S.seenRain = true;
    fishNews();
    if (!plated()) S.special = null;
    Town.newDay();
    digSpot();
    granShow();
    // you fell asleep before they could give it to you
    if (S.told.iris > 1) later(3, cameraGift);
    later(5, giveBack);
    if (S.told.rusty > 1) later(3, detectorGift);
    if (S.total) prizes();
    petsNow();
    repaint();
    hud();
    hint();
    if(!resume)save();
    walk = true;
    nav();
    if (left && !resume) toast(RETURN_NOTE, 'icon:coin');
    arrival = null;
    $('season').hidden = true;
    $('hud').hidden = false;
    World.skiff(S.total === 0);
    if(resume){walk=false;openCafe(resume);save()}
  }
  /* ---------- Finlo, his shop and the contest ---------- */
  const CONTEST_DAY = 13, // the second Sunday of the season
    FISHSET = ['fishhat', 'fishcoat', 'fishboots', 'fishbag'],
    contestOn = () => (S.contest?.day === S.total && S.contest.place === undefined && phase !== 'evening' ? S.contest : null),
    LENT = 3, // casts a day with Finlo's rod
    canFish = () => S.tool.rod > 0 || S.finlo > 1 || !!contestOn(), // he lends you a rod for the lesson and the contest, and later for a few casts a day
    lending = () => !S.tool.rod && S.finlo > 2 && !contestOn(),
    castsLeft = () => LENT - (S.lent[0] === S.total ? S.lent[1] : 0),
    ranks = (c) => [...c.R, ['you', c.mine]].sort((a, b) => b[1] - a[1]);
  let fishingParty=null,plazaSnow=null;
  const snowSpot=[2.75,6.85];
  function packScene(g){
    if(!g)return;
    g.removeFromParent();g.traverse(m=>m.geometry?.dispose());
  }
  function buildSnow(){
    const level=S.snowFriend?.year===S.year?S.snowFriend.n:0;
    if(level>=3){Sound.play('bell');gesture(Town.you,'wave',1.3);return}
    S.snowFriend={year:S.year,n:level+1,colour:S.snowFriend?.year===S.year?S.snowFriend.colour:Math.floor(Math.random()*4)};
    const [x,z]=snowSpot;
    for(let i=0;i<9;i++)Life.puff('flake',x+Math.random()-.5,World.y(x,z)+.5+level*.4,z,0,.38,0,.13,.7,'#faffff',0);
    gesture(Town.you,'cheer',.8);Sound.play(level===2?'bell':'plop');save();
  }
  function seasonalScene(dt){
    const y=Town.you, outside=walk&&!inside(y.x)&&!Room.here(y.x)&&!Gran.on;
    const [x,z]=snowSpot,winter=S.season===1&&outside;
    const n=S.snowFriend?.year===S.year?S.snowFriend.n:0;
    World.plazaSnow=winter?snowSpot:null;
    if(plazaSnow&&(!winter||plazaSnow.level!==n)){
      packScene(plazaSnow);plazaSnow=null;
    }
    if(winter&&!plazaSnow){
      const k=new Kit(),white='#fffaf2',blue='#d6e9ed',coal='#493844',c=['#ce5756','#328884','#8961ae','#f2aa43'][S.snowFriend?.colour||0];
      k.e(blue,[0,.055,0],[.62,.105,.5]);
      k.e(white,[0,n?.41:.2,0],n?.49:.25);
      if(!n)for(const i of [-1,1])k.e(white,[i*.32,.13,.14],.15);
      if(n>=2){
        k.e(white,[0,.99,0],.37);
        for(const side of [-1,1]){
          k.tube('#855a47',[[side*.25,.94,0],[side*.55,1.1,.03],[side*.66,1.27,0]],.036);
          k.e(coal,[side*.114,1.03,.346],.03);
          k.e('#f5a09a',[side*.18,.968,.309],.045);
        }
        k.e('#fa873d',[0,.97,.411],[.053,.056,.14]);
      }
      if(n===3){
        k.c(c,[0,.758,0],.367,.136);
        k.lo(c,[.155,.586,.43],.145,.425,.068,.03,[0,0,.16]);
        if(S.snowFriend.colour%2){
          k.c('#3c475f',[0,1.24,0],.405,.068);
          k.c('#394057',[0,1.417,0],.269,.352);
          k.c(c,[0,1.324,0],.276,.085);
        }else{
          k.e(c,[0,1.277,0],[.348,.234,.342]);
          k.c('#ffe5bc',[0,1.229,0],.373,.1);
          k.e(white,[.08,1.51,0],.099);
        }
        for(let j=0;j<3;j++)k.e(coal,[0,.48-j*.118,.48],.026);
      }
      plazaSnow=k.mesh();plazaSnow.level=n;plazaSnow.name='plazaSnow';plazaSnow.position.set(x,World.y(x,z),z);
      plazaSnow.rotation.y=-.44;World.scene.add(plazaSnow);
    }
    const contest=outside&&contestOn();
    if(fishingParty&&(!contest||contest.day!==fishingParty.day)){
      for(const b of fishingParty.friends)Town.kill(b);
      packScene(fishingParty.g);fishingParty=null;
    }
    if(!contest)return;
    if(!fishingParty){
      const k=new Kit(),h=World.QUAY.y;
      for(const x of [12.55,18.45])k.c('#9d6750',[x,h+1.62,-26.73],.046,3.24);
      const knot=i=>[12.55+i*.59,h+3.17-.48*Math.sin(i*Math.PI/10),-26.73];
      k.tube('#90593f',Array.from({length:11},(_,i)=>knot(i)),.018);
      for(let i=0;i<10;i++)k.shape(['#ee7462','#ffce60','#44bdb3','#fff0cc'][i%4],[[0,0],[.21,-.39],[.42,0]],.022,knot(i+.15),[0,0,0],'lit',0);
      const friends=contest.R.slice(0,2).map(([id],i)=>{
        const x=i?16.65:13.69,z=-26.26;
        const b=Town.body(id,x,z,Math.PI);b.y=h;
        k.tube('#9c5f39',[[x-.28,h+.69,z-.12],[x-.47,h+1.55,z-1],[x-.53,h+1.72,z-2.08]],.03,5);
        k.tube('#faeed9',[[x-.53,h+1.72,z-2.08],[x-.53,.07,z-2.8]],.009,3);
        k.e('#f45c4d',[x-.53,.08,z-2.8],.09);
        return b;
      });
      const g=k.mesh();g.name='quayContest';World.scene.add(g);fishingParty={friends,g,day:contest.day};
    }
    for(const [i,b] of fishingParty.friends.entries()){
      const near=Math.hypot(y.x-b.x,y.z-b.z)<23;
      b.R.g.visible=near;
      if(near){b.ry=Math.PI+.15*Math.sin(T*.9+i);Town.pose(b,T,dt)}
    }
  }
  function fishNews() {
    if (!S.finlo && S.here.burl && S.total >= 6 && S.total - S.moved >= 5 && coveLevel() > 2) {
      S.finlo = 1; // he arrives this morning: comer()
    }
    if(S.season!==1)delete S.snowFriend;
    if (S.finlo > 2 && S.dayIn === CONTEST_DAY && S.contest?.day !== S.total) {
      // the best of the others is a good fish for the rod you have, not a miracle
      const top = [33, 34, 76, 145, 210][Math.max(1, S.tool.rod) - 1],
        who = ['bram', 'marlo', 'juniper'].sort(() => Math.random() - 0.5);
      S.contest = { day: S.total, mine: 0, R: [1, 0.78, 0.55].map((k, i) => [who[i], Math.round(top * k * (0.93 + Math.random() * 0.14))]) };
    }
    if (contestOn() && clock < CLOSE * DAY_LEN) later(1.6, () => toast('Fishing contest today!', 'icon:fish'));
    if (eclDay() && clock < NOON * DAY_LEN) later(2, () => toast('The moon will cover the sun at noon!', 'icon:eclipse'));
  }
  /* ---------- the town grows ---------- */
  // Five days to settle in at first, a week after the four early shops.
  const moveGap = () => S.here.burl && S.here.finlo && S.here.nutmeg && S.here.swatch ? 7 : 5;
  const mover = (day = S.total) => {
    if (day < 1 || S.moved === day || (S.here.burl && day - S.moved < moveGap())) return null;
    const lvOf = (id) => MOVES[id].lv || REG[id].lv,
      L = Object.keys(MOVES).filter((id) => !S.here[id] && (MOVES[id].lv ? coveLevel() >= MOVES[id].lv || (id === 'burl') : id === 'finlo' ? S.finlo > 0 : S.met[id]) && (id === 'burl' || id === 'finlo' || Gossip.ready(S.guest, id)));
    return L.includes('burl') ? 'burl' : L.includes('finlo') ? 'finlo' : L.includes('nutmeg') ? 'nutmeg' : L.includes('swatch') ? 'swatch' : L.sort((a, b) => !!MOVES[b].soon - !!MOVES[a].soon || lvOf(a) - lvOf(b))[0] || null;
  };
  // something they have not said just now: the last few lines wait their turn
  const spoken = {};
  function freshOf(id, L) {
    const was = (spoken[id] ||= []),
      left = L.filter((s) => !was.includes(s)),
      s = rnd(left.length ? left : L.filter((s) => s !== was.at(-1)).concat(L).slice(0, Math.max(1, L.length - 1)));
    was.push(s);
    if (was.length > 4) was.shift();
    return s;
  }
  let calmT = 0; // how long you have been standing about in town
  function comer(dt) {
    if (phase !== 'morning' || !canWalk() || bench || Bond.on || Fish.on || !$('catch').hidden || Room.here(Town.you.x) || inside(Town.you.x)) return void (calmT = 0);
    if ((calmT += dt) < 1.4) return;
    caller();
  }
  // whoever is due this morning: true when something begins
  function caller() {
    const who = mover();
    if (who) return moveIn(who), true;
    if (S.moved === S.total || S.letter || S.oom.last === S.total || S.sights.last === S.total) return false; // one thing a morning
    if (S.gran.hello && oomNext() >= 0 && onBeach()) return oomWakes(), true;
    granPost();
    return homing || !$('card').hidden;
  }
  // a scene has the whole screen: nav() puts away every button that comes and goes with the place you stand in
  function offstage() {
    nav();
    $('toast').classList.remove('on');
    $('hud').hidden = $('nav').hidden = $('main').hidden = $('act').hidden = true;
  }
  function moveIn(who) {
    const m = MOVES[who],
      p = REG[who] || KEEPERS.find((k) => k.id === who),
      v = $('veil'),
      y = Town.you,
      back = [y.x, y.z, y.ry];
    walk = false;
    dest = null;
    near = null;
    card();
    hint();
    const go = () => {
      S.moved = S.total; // both at once: the page may be closed at any moment
      S.here[who] = 1;
      Town.showPals(false); // nobody else walks through the scene
      Movein.start({
        ...m, who, name: p.name, role: p.role, line1: m.line, done: m.done || 'Moved in!',
        then(b) {
          Town.kill(b);
          Town.showPals(true);
          walk = true;
          $('hud').hidden = false;
          hudWas = '';
          save();
          repaint();
          nav();
          if (who === 'burl') return firstShop();
          if (who === 'finlo' && S.finlo < 3) {
            camera(1);
            if (S.finlo === 1) readLine(null, 'All that unpacking made me hungry. Got a table for me?', 'Finlo');
            readLine(null, S.finlo === 1 ? 'Meet me at the quay after work. Let’s go fishing!' : 'Come down to the quay. I’ve got a spare rod for you.', 'Finlo');
            return;
          }
          if (who === 'olive') later(1.6, () => toast('The telescopes are open at night!', 'icon:moon'));
          v.classList.add('on');
          setTimeout(() => {
            [y.x, y.z] = back;
            y.y = World.y(y.x, y.z);
            y.ry = y.R.g.rotation.y = back[2];
            y.path = [];
            camera(1);
            v.classList.remove('on');
            nav();
          }, 260);
        },
      });
      offstage();
      camera(1);
      v.classList.remove('on');
    };
    v.classList.add('on');
    calm || location.hash === '#test' ? go() : setTimeout(go, 260);
  }
  /* ---------- Oom (oom.js): a step more awake whenever the town is ready for it ---------- */
  const festsSeen = () => S.year * 4 + nthOf(S.season), // seasons gone by
    oomNext = () => (S.total < S.oom.last + 2 || S.total === S.gran.last || S.total === S.gran.post ? -1 : Oom.next(S.oom.n, coveLevel(), festsSeen()));
  // only for whoever comes down to the beach and stands still there: nobody is whisked away from what they were doing
  function onBeach() {
    const y = Town.you;
    return y.z < -12.5 && y.z > -30 && Math.abs(y.x + 6) < 12 && !y.path?.length;
  }
  function oomWakes() {
    const y = Town.you,
      i = S.oom.n;
    walk = false;
    dest = null;
    near = null;
    hint();
    veil(() => {
      Town.showPals(false);
      offstage();
      Oom.start(i, () => {
        S.oom.n = i + 1;
        S.oom.last = S.total; // you stay where you watched it from
        y.path = [];
        Town.showPals(true);
        walk = true;
        $('hud').hidden = false;
        hudWas = '';
        xpPart(XP_PART.story);
        parcelFor('icon:shell', 'It came out of the bay', 1, 1);
        toast('A golden parcel on the sand!', 'icon:parcel');
        Sound.play('level');
        save();
        nav();
      });
    });
  }
  /* ---------- small moments around town (sights.js): one begins where you happen to be, and lets you go on to where you were going ---------- */
  let sightT = 0,
    encore = {}; // what already happened a second time today
  function sight() {
    if (Sights.busy || (sightT = (sightT + 1) % 8)) return;
    const y = Town.you;
    if ((phase !== 'morning' && phase !== 'evening') || !canWalk() || bench || Bond.on || Fish.on || homing || jobs.length || !$('catch').hidden || Room.here(y.x) || inside(y.x)) return;
    const s = Sights.here({ x: y.x, z: y.z, lv: coveLevel(), season: S.season, night: World.night || 0, snow: U.uSnow.value > 0.4 });
    if (!s) return;
    const Q = S.sights;
    if (s.id in Q.seen) {
      // seen before: now and then it simply happens, without words
      if (Q.seen[s.id] === S.total || encore[s.id] === S.total || (S.total + s.lv) % 3) return;
      encore[s.id] = S.total;
      return Sights.start(s.id, false);
    }
    if (S.total < Math.max(2, Q.last + 2) || S.oom.last === S.total || S.gran.last === S.total || S.gran.post === S.total || S.moved === S.total || S.letter || (s.id === 'turtles' && oomNext() >= 0)) return;
    const on = dest,
      path = y.path;
    walk = false;
    dest = null;
    near = null;
    y.path = [];
    hint();
    offstage();
    Q.seen[s.id] = Q.last = S.total; // at once: the page may be closed at any moment
    parcelFor(s.pic, s.why);
    xpPart(XP_PART.story);
    save();
    Sights.start(s.id, true, () => {
      walk = true;
      $('hud').hidden = false;
      hudWas = '';
      y.path = path;
      dest = on;
      toast('A parcel, for keeping so still!', 'icon:parcel');
      Sound.play('find');
      nav();
    });
  }
  // Nothing appears before the fishing lesson and the first few shifts.
  const tideHour = () => Tides.hour(clamp(clock / DAY_LEN,0,1)),
    coastOpen = () => S.finlo > 2 && S.total >= 5 && (Tides.known(S) || coveLevel() >= 8),
    onCoast = () => (phase === 'morning' || phase === 'evening') && coastOpen(),
    atCoast = () => onCoast() && canWalk() && !busy() && !Fish.on && !bench && !Bond.on && !homing && !sheetOn && !talkOn && $('card').hidden;
  function readBottle() {
    if (!atCoast() || !Tides.waiting(S)) return;
    halt(Town.you);
    dest = near = null;
    Sound.play('find');
    card(Tides.bottle(S,tideHour()));
    $('card').className='tide-note';
    $('hud').hidden=true;
    $('toast').classList.remove('on');
    nav();
    save();
    $('card').onclick = e => {
      if (!e.target.closest('.go')) return;
      Sound.play('tap');
      card();
      $('hud').hidden=false;
      hudWas='';
      nav();
    };
  }
  function setSail() {
    if (!atCoast() || !Tides.known(S)) return;
    const y=Town.you, facing=y.ry;
    halt(y);
    y.path.length=0;
    walk=false;
    dest=near=null;
    hint();
    veil(()=>{
      offstage();
      y.sit=1;
      Tides.start(S,tideHour(),calm,(shell,star)=>{
        if (shell) gain('shell',1);
        if (star) {
          S.things.seastar=1;
          S.known['decor:seastar']=2;
        }
        save();
      },()=>{
        y.R.g.position.set(y.x,y.y,y.z);
        y.R.g.rotation.set(0,facing,0);
        y.ry=facing;
        y.sit=0;
        y.act=null;
        walk=true;
        $('hud').hidden=false;
        hudWas='';
        nav();
      },veil);
    });
  }
  // hello from the beach; the first one of a day, Oom blows something ashore
  const shoreStep = { x: Oom.SHORE[0], z: Oom.SHORE[1] };
  let sailAt = 0;
  const mayVisit = () => S.oom.n >= Oom.WAKE.length && S.oom.hi === S.total && T >= sailAt && World.night < .59;
  function visitOom() {
    if (!mayVisit() || !canWalk() || busy() || Fish.on || bench || Bond.on || homing || !onBeach()) return;
    const y = Town.you, facing = y.ry;
    walk = false;
    dest = near = null;
    hint();
    veil(() => {
      offstage();
      Oom.visit(() => {
        y.R.g.position.set(y.x, y.y, y.z);
        y.R.g.rotation.y = y.ry = facing;
        y.act = null;
        walk = true;
        $('hud').hidden = false;
        hudWas = '';
        nav();
      });
    });
  }
  function hiOom() {
    halt(Town.you);
    Oom.hello(S.oom.n, World.night || 0, S.oom.hi !== S.total && S.total % 3 === 0);
    if (S.oom.n < 2 || S.oom.hi === S.total) return;
    S.oom.hi = S.total;
    sailAt = T + 1.95;
    later(1.6, () => {
      const [k, n] = gainNeeded(2 + (S.oom.n >> 1));
      toast(`Oom found you something: +${n}`, 'icon:' + k);
      Sound.play('perfect');
      save();
    });
  }

  /* ---------- the eclipse (eclipse.js): at noon everybody goes down to the beach, whatever they were doing ---------- */
  const NOON = 0.25, // of the day, as the clock shows it
    eclDay = () => Eclipse.day(S.season, S.dayIn) && S.ecl.day !== S.total && S.total > 0;
  let eclWarned = 0;
  function eclipse() {
    if (Eclipse.on) return;
    const f = clock / DAY_LEN;
    if (!eclDay() || f < NOON - 0.05 || f > NOON + 0.3) return void (World.ecl && (World.ecl = null));
    World.ecl = { k: clamp((f - NOON + 0.05) / 0.05, 0, 1) * 0.3 }; // the light goes thin first
    if (eclWarned !== S.total) {
      eclWarned = S.total;
      toast('It’s getting dark. Look up!', 'icon:eclipse');
      Sound.play('bell');
    }
    if (f < NOON || busy() || sheetOn || talkOn || $('veil').classList.contains('on') || !(phase === 'open' ? !run.shut : canWalk() && Fish.free)) return;
    if (bench) stand(); // the best seat is on the beach
    Bond.stop(); // a race or a splash can be done again later
    const y = Town.you,
      back = [y.x, y.z, y.ry],
      open = phase === 'open',
      // whoever is in the cafe comes along, then friends
      crowd = [...new Set([...folk.map((c) => c.look), ...REGULARS.filter((r) => S.here[r.id]).sort((a, b) => (b.id === 'olive') - (a.id === 'olive') || (S.pts[b.id] || 0) - (S.pts[a.id] || 0)).map((r) => r.id), ...KEEPERS.filter((k) => S.here[k.id] && k.id !== 'finlo').map((k) => k.look)])].slice(0, 10);
    if (!open) walk = false;
    dest = null;
    near = null;
    hint();
    veil(() => {
      if (!open) Town.showPals(false);
      offstage();
      $('catch').hidden = $('tags').hidden = true;
      Eclipse.start({
        crowd,
        then() {
          S.ecl.day = S.total; // only now: whoever closes the game halfway sees it again
          S.ecl.n++;
          $('tags').hidden = false;
          [y.x, y.z, y.ry] = back;
          y.y = World.y(y.x, y.z);
          y.path = [];
          y.R.g.rotation.y = y.ry;
          if (!open) Town.showPals(true), (walk = true);
          $('hud').hidden = $('main').hidden = false;
          hudWas = '';
          lightT = 0.1; // the windows wake up too
          camera(1);
          for (const id of crowd) if (REG[id] && S.here[id]) S.pts[id] = (S.pts[id] || 0) + 1;
          xpPart(XP_PART.story);
          if (S.gems['t-noon']) parcelFor('icon:eclipse', 'You watched the eclipse', 1, 1), toast('A golden parcel, to remember today', 'icon:parcel');
          else treasure('t-noon');
          save();
          nav();
        },
      });
      camera(1);
    });
  }

  /* ---------- Rory’s concerts (music.js): Saturday evenings, and the first evening there is a stage ---------- */
  const GIG_DAY = 5,
    gigDay = (i = S.dayIn) => S.town.stage > 0 && S.here.rory && i % 7 === GIG_DAY,
    gigOn = () => phase === 'evening' && S.gig.day !== S.total && S.town.stage > 0 && !!S.here.rory && (gigDay() || !S.gig.n);
  function gig() {
    if (!gigOn() || busy() || $('veil').classList.contains('on')) return;
    const y = Town.you,
      n = S.town.stage,
      // friends first, and shopkeepers fill the seats that are left
      crowd = [...REGULARS.filter((r) => S.here[r.id] && r.id !== 'rory').sort((a, b) => (S.pts[b.id] || 0) - (S.pts[a.id] || 0)).map((r) => r.id), ...KEEPERS.filter((k) => S.here[k.id] && k.id !== 'finlo').map((k) => k.look)].slice(0, 4 + n * 2);
    Bond.stop();
    walk = false;
    dest = null;
    near = null;
    card();
    hint();
    veil(() => {
      Town.showPals(false);
      offstage();
      $('catch').hidden = true;
      Music.start({
        n, song: S.gig.n, crowd,
        then(claps, whole) {
          Town.showPals(true);
          y.path = [];
          y.act = null;
          walk = true;
          $('hud').hidden = false;
          hudWas = '';
          if (whole) {
            const coins = Math.round((avg() * 2 * n) / 5) * 5;
            Object.assign(S.gig, { day: S.total, n: S.gig.n + 1, hum: S.total + 1 });
            for (const id of ['rory', ...crowd.filter((id) => REG[id]).slice(0, 1 + n)]) S.pts[id] = (S.pts[id] || 0) + (id === 'rory' ? 2 : 1);
            earn(coins);
            xpPart(0.03);
            toast(`The crowd filled the hat: +${num(coins)}`, 'folk:rory');
            later(2.8, () => toast('Everybody will hum it tomorrow', 'icon:emo-note'));
            Sound.play('heart');
          }
          save();
          nav();
        },
      });
    });
  }
  const GIGAT = {};

  /* ---------- Uncle Zak (gran.js; Gran May in Kettle Cove, so the code says gran): a letter, a postcard every season, a tin with a recipe, and one day he comes home ---------- */
  const granShow = () => Gran.show(S.gran.clue >= 0 && !S.gran.found[S.gran.clue] ? S.gran.clue : null),
    granNext = () => [0, 1, 2, 3].map((n) => (n + FIRST) % 4).find((i) => !S.gran.found[i]) ?? -1; // her pages are in the order of SEASONS
  function granCard(title, lines, go, pic, then, read) {
    S.gran.post = S.total;
    card(`<div class="post">${pic ? `<i data-i="${pic}:110"></i>` : ''}<h2>${title}</h2>${lines.map((l) => `<p>${l}</p>`).join('')}<em>Love, Uncle Zak</em></div><button class="go">${go}</button>`);
    nav();
    Sound.play('open');
    $('card').onclick = (e) => {
      if (!e.target.closest('.go')) return;
      Sound.play('tap');
      card();
      nav();
      read?.(); // only now: whoever leaves in the middle of a letter finds it again
      save();
      if (then) then();
    };
  }
  function granHello(then) {
    granCard(S.total ? 'Pell found an old letter!' : `Dear ${esc(S.you)},`, Gran.HELLO, 'Thank you, Uncle Zak!', 'folk:gran', then, () => (S.gran.hello = 1));
  }
  function granPost() {
    if (((S.finlo === 1 || S.finlo === 2) && S.total - S.moved < 3) || S.letter) return; // his lesson first, but it holds up the post for a few days only
    if (!S.gran.hello) return granHello();
    const i = granNext();
    if (i < 0) return !S.gran.home && S.total > S.gran.last + 2 && granHome();
    // one card a season, when the first days are over
    if (S.gran.clue === i || coveLevel() < 3 || (festsSeen() === nthOf(i) ? S.dayIn < 4 : festsSeen() < nthOf(i)) || S.total < S.gran.last + 4) return;
    granCard('A postcard!', Gran.PAGES[i].card, 'I’ll go and look!', `icon:s-${GRANS[i].season}`, granShow, () => (S.gran.clue = i));
  }
  // behind the closed curtain
  function veil(fn) {
    const v = $('veil');
    v.classList.add('on');
    const go = () => {
      try {
        fn();
        camera(1);
      } finally {
        v.classList.remove('on'); // whatever happens, the screen never stays white
      }
    };
    calm || location.hash === '#test' ? go() : setTimeout(go, 260);
  }
  let homing = false;
  const hasBook = () => S.gran.clue >= 0 || GRANS.some((_, i) => S.gran.found[i]);
  function bookLink() {
    if (!hasBook()) return '';
    return `<button data-book class="book-link"><i data-i="food:crumble:49"></i><span>${Gran.by}’s scrapbook<small>${GRANS.filter((_, i) => S.gran.found[i]).length} of 4 recipes</small></span><b>›</b></button>`;
  }
  function readBook(id) {
    if (!hasBook() || Scrapbook.on) return;
    const back = sheetOn ? page : null, previous = $('sheet').querySelector('main')?.scrollTop || 0;
    const playable = () => walk && ['morning','evening'].includes(phase) && !busy() && !Fish.on &&
      !talkOn && !bench && !homing && !Bond.on && !Doors.busy && $('card').hidden;
    Scrapbook.show({
      name: Gran.by, icons, g: S.gran, count: S.oom.n,
      playable,
      replay(i, again) {
        if (!playable() || !(i === 4 ? S.gran.home : S.gran.found[i])) return again();
        homing = true;
        granScene(i, () => {
          if (back) {
            sheet(back);
            $('sheet').querySelector('main').scrollTop = previous;
          }
          again();
        }, true);
      },
    }, id);
  }
  function granScene(i, then, replay = false) {
    const y = Town.you,
      back = [y.x, y.z, y.ry, y.y];
    if (sheetOn) closeSheet();
    walk = false;
    dest = null;
    near = null;
    card();
    hint();
    veil(() => {
      Town.showPals(false);
      y.R.g.visible = false;
      offstage();
      Scrapbook.prepare(S.gran, i);
      Gran.start(i, () => {
        homing = false;
        [y.x, y.z, y.ry, y.y] = back;
        y.R.g.rotation.y = y.ry;
        Town.showPals(true);
        y.R.g.visible = true;
        walk = true;
        $('hud').hidden = false;
        hudWas = '';
        then();
        save();
        nav();
      }, replay);
      // you go along, unseen: from inside your house or a shop the camera would stay in there
      [y.x, y.z] = Gran.on.at;
      y.y = World.y(y.x, y.z);
      y.path = [];
    });
  }
  function granTin() {
    const i = S.gran.clue,
      y = Town.you;
    if (!Gran.at || Gran.on || homing) return;
    homing = true;
    y.ry = Math.atan2(Gran.at[0] - y.x, Gran.at[1] - y.z);
    gesture(y, 'pick', 0.8);
    Sound.play('star');
    walk = false;
    later(0.8, () =>
      granScene(i, () => {
        const d = GRANS[i];
        S.gran.found[i] = 1;
        S.gran.last = S.total;
        const on = learnt(d.id); // there was room on the menu
        xpPart(XP_PART.story);
        granShow();
        repaint();
        const firstPage = on && GRANS.filter((_, j) => S.gran.found[j]).length === 1;
        card(`<div class="post recipe"><i data-i="food:${d.id}:170"></i><h2>${d.name}</h2><p>${Gran.PAGES[i].note}</p><em>${Gran.by}</em><small>Recipe ${Object.keys(S.gran.found).length} of 4. You can cook it now!</small></div><button class="go">${firstPage ? 'Add to scrapbook' : on ? 'I’ll make it!' : 'Put it on the menu'}</button>`);
        nav();
        Sound.play('level');
        buzz(30);
        $('card').onclick = (e) => {
          if (!e.target.closest('.go')) return;
          Sound.play('tap');
          card();
          nav();
          if (firstPage) readBook('day' + i);
          else if (!on) (swapIn = d.id), sheet('menu'); // full: which one makes room?
        };
      }),
    );
  }
  function granHome() {
    if (homing) return;
    homing = true;
    granScene(4, () => {
      S.gran.home = 1; // only now: somebody who leaves in the middle sees him come home next time
      S.clothes.granapron = 1;
      card(`<div class="post recipe"><i data-i="wear:granapron:170"></i><h2>Uncle Zak’s apron</h2><p>Wear it whenever you miss me!</p><em>Love, Uncle Zak</em><small>It hangs in your wardrobe at home.</small></div><button class="go">Thank you, Uncle Zak!</button>`);
      nav();
      Sound.play('level');
      $('card').onclick = (e) => e.target.closest('.go') && (Sound.play('tap'), card(), nav());
    });
  }
  // the furniture maker's first customer: the hand points at the door (Guide step "shop")
  function firstShop() {
    camera(1);
    if (!S.own.table2 && !tableMorning()) toast('The workshop is open!', 'icon:u-table2');
  }
  // the lesson: he hands you his own rod and you catch one
  function lesson(b) {
    gesture(b, 'cheer', 1.4);
    readLine(b, 'Here, use my rod. Tap once when the float goes under.');
    emote(b, 'icon:t-rod', 2);
    b.wait = 30;
    later(1.5, () => {
      if (!walk || sheetOn || Fish.on) return;
      const s = Fish.spots[0];
      reach(s.x, s.z, 0.6, () => goFish(s));
    });
  }
  function opened() {
    S.finlo = 3;
    fishNews();
    repaint();
    nav();
    save();
    // Let the fish have its moment. A second cast, walking away or opening a
    // menu means the player has moved on. The loan terms stay in Fishing.
    const spot = Fish.at;
    later(3.8, () => {
      if (!walk || sheetOn || talkOn || !Fish.on || Fish.at !== spot || Fish.state !== 'show') return;
      const b = Town.pals.find(b => b.r?.id === 'finlo');
      if (b) gesture(b, 'cheer', 1.6);
      readLine(b, lending()
        ? 'My first catch was a boot! Borrow my rod for three casts a day. We’ll split the coins at the bait shop.'
        : 'My first catch was a boot! Come see me at the bait shop sometime.', 'Finlo');
    });
  }
  /* ---------- treasures, and your own house ---------- */
  const gemsOf = (s) => TREASURES.filter((t) => t.s === s),
    haveOf = (s) => gemsOf(s).filter((t) => S.gems[t.id]).length;
  function gemReason(t) {
    if (t.of) return 'Finish ' + FRIENDS.find(r => r.id === t.of).name + '’s story';
    if (t.s === 'sea') return 'Reel it in while fishing';
    if (t.s === 'dig' && !t.metal) return 'Dig up a sparkling spot';
    return t.how;
  }
  function treasure(id) {
    if (S.gems[id]) return;
    const t = Treasure.BY[id],
      first = !Object.keys(S.gems).length,
      was = Nest.stage(Object.keys(S.gems).length);
    S.gems[id] = S.total + 1;
    if (Nest.group) nestNow();
    save();
    gemQ.push({ t, id, first, n: haveOf(t.s), grew: Nest.stage(Object.keys(S.gems).length) > was });
  }
  // Who waits for whom: a card, a page, a scene or a working day comes first, then a banner, then a line of news. A card that opens sends the banner away (card()).
  const stageFree = () => $('card').hidden && $('catch').hidden && $('memo').hidden && !sheetOn && !talkOn && !Night.on && Bond.on?.k !== 'sit' && !['open', 'decor', 'me'].includes(phase) && !busy();
  const gemQ = [];
  let gemWait = 0, showingGem;
  function nextGem(dt) {
    // Let the words of an active conversation take the space first. Do
    // not lose the award, or bring it back after another card replaced it.
    const pause = !!cared?.r || Bond.on?.k === 'song' || phase === 'decor' || sheetOn;
    if (showingGem) {
      const panel = $('catch');
      if (panel.firstElementChild !== showingGem.node || panel.hidden) {
        panel.style.visibility = '';
        showingGem = null;
      } else if (pause) {
        // The award is already on the shelf. Don't replay it on return.
        panel.hidden = true;
        panel.style.visibility = '';
        showingGem = null;
      }
      else {
        if (panel.style.visibility) panel.style.visibility = '';
        if ((showingGem.left -= dt) <= 0) {
          panel.hidden = true;
          showingGem = null;
        }
      }
    }
    if (pause) return;
    gemWait -= dt;
    if (!gemQ.length || gemWait > 0 || (tableMorning() && Shops.here(Town.you.x)) || news.length || performance.now() - toastAt < toastFor || !stageFree()) return;
    const { t, id, first, n, grew } = gemQ.shift(),
      u = Town.you,
      [x, y] = World.project(u.x, u.y + 2.4, u.z),
      e = $('catch'),
      of = gemsOf(t.s).length;
    if (phase !== 'open') gesture(u, 'cheer', 1.4);
    burst(x, y, '#ffd24d', 40);
    Sound.play('star');
    buzz([18, 40, 34]);
    e.innerHTML = `<i data-i="gem:${id}:92"></i><span><b>${t.name}</b><small>${gemReason(t)}</small>${first ? '<small class="shelfNote">On your shelf at home</small>' : ''}</span><em><i data-i="icon:gem:36"></i>Treasure!</em>`;
    icons(e);
    e.className = 'new';
    e.hidden = false;
    clearTimeout(gemT);
    showingGem = { node: e.firstElementChild, left: 7 };
    gemWait = 4.8;
    if (n === of) later(2.4, () => toast('You found the whole set! +5% coins', 'icon:star'));
    else if (grew) later(2.4, () => toast('Your treasure shelf got bigger!', 'icon:gem'));
  }
  let gemT = 0;
  // what your cafe, your friends and the calendar have earned you; one at a time
  function prizes(ready = false) {
    if (S.prizeDay === S.total) return;
    const day = S.total;
    const G = { level: coveLevel(), best: Math.max(0, ...Object.keys(S.dish).map(stars)) },
      due = TREASURES.filter((t) => {
        if (S.gems[t.id]) return false;
        if (t.at) return t.at(S, G) >= 1;
        if (t.of) return (S.told[t.of] || 0) > 3;
        if (t.id === 't-week') return S.total > 6;
        if (t.id === 't-chart') return SKY.every((s) => S.stars[s.id]);
        if (t.id === 't-oom') return S.year > 0;
        if (t.id === 't-cup') return S.cups > 0;
        const f = t.id.match(/^t-fest(\d)$/);
        return f && S.total >= DAYS_PER_SEASON * (nthOf(+f[1]) + 1);
      });
    if (!due.length) return;
    const id = (due.find(t => t.id === 't-coin') || due[0]).id;
    const show = () => {
      // Coming back from a menu or the editor also calls stroll(). A
      // second trip should not empty the whole queue in one morning.
      if (Night.on || S.total !== day || S.prizeDay === day || S.gems[id]) return;
      S.prizeDay = day;
      treasure(id);
    };
    if (ready) show();
    else later(1.2, show);
  }
  // where it glitters today: any quiet place you can walk to, a different one every day
  function digSpot() {
    if (S.dug.day === S.total || S.total < 4) return Dig.show(null);
    const r = rng(S.total * 97 + 13);
    for (let i = 0; i < 900; i++) { // most of the land is taken: with few tries many days had nothing to dig
      const x = -30 + r() * 60,
        z = -27 + r() * 41;
      if (World.wet(x, z) || Math.hypot(x, z + 4) < 9 || !World.stands(x, z, 0.01) || !World.free(x, z) || [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([a, b]) => !World.stands(x + a, z + b, 0.01)) || World.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.6 || (Math.abs(t.x - x) < 1.6 && t.z > z && t.z < z + 7)) || STOPS.some((s) => Math.hypot(s.at[0] - x, s.at[1] - z) < 2.5) || Town.loot.some((l) => Math.hypot(l.x - x, l.z - z) < 1.6)) continue;
      const end = Walk.path(1.4, 2.4, x, z).pop();
      if (end && Math.hypot(end[0] - x, end[1] - z) < 0.4) return Dig.show([x, z]);
    }
    Dig.show(null);
  }
  // a quiet place where a hole does no harm: r gives the numbers; x0..x1 how far to look
  const quiet = (x, z) => !World.wet(x, z) && Math.hypot(x, z + 4) > 8 && World.stands(x, z, 0.01) && World.free(x, z) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !World.stands(x + a, z + b, 0.01));
  let buried = null; // where metal lies today: { day, L: [[x, z]] }
  const FIVE = 5;
  function metalMap() {
    if (S.metal.day !== S.total) Object.assign(S.metal, { day: S.total, done: [] });
    if (buried?.day === S.total) return buried.L;
    const r = rng(S.total * 131 + 29),
      L = [];
    for (let i = 0; i < 260 && L.length < FIVE; i++) {
      const far = L.length === FIVE - 1, // one of them in the far cove
        x = far ? 42 + r() * 26 : -29 + r() * 60,
        z = far ? -11 + r() * 20 : -26 + r() * 40;
      if (!quiet(x, z) || L.some((q) => Math.hypot(q[0] - x, q[1] - z) < 9)) continue;
      const end = Walk.path(1.4, 2.4, x, z).pop();
      if (end && Math.hypot(end[0] - x, end[1] - z) < 0.4) L.push([x, z]);
    }
    buried = { day: S.total, L };
    return L;
  }
  let beepT = 0,
    digging = null, // the place being dug up at this moment
    swingT = 0;
  // in your hand and in town: it hums, and close to something it cannot keep still
  const sweeping = () => S.metal.on && canWalk() && !bench && !Fish.on && !Town.you.act && !inside(Town.you.x) && (phase === 'morning' || phase === 'evening');
  function metalTick(dt) {
    const y = Town.you;
    if (!sweeping()) return void (y.sweep = 0);
    y.sweep = swingT += dt;
    const L = metalMap();
    let d = 99,
      n = -1;
    L.forEach((q, i) => {
      const e = Math.hypot(q[0] - y.x, q[1] - y.z);
      if (!S.metal.done.includes(i) && e < d) (d = e), (n = i);
    });
    if (Detect.at && (n < 0 || L[n] !== Detect.at || d > 3.5)) Detect.show(null);
    if (n >= 0 && d < 1.7 && !Detect.at) {
      Detect.show(L[n]);
      emote(y, 'bang', 1.2);
      Sound.play('find');
      buzz(18);
    }
    const k = n < 0 ? 0 : clamp(1 - (d - 1) / 13, 0, 1);
    $('sweep').dataset.s = k ? Math.min(5, 1 + Math.floor(k * 5)) : 0;
    if ((beepT -= dt) < 0) {
      beepT = lerp(1.7, 0.2, k ** 0.8);
      const p = Detect.hold(y, y.sweep);
      Detect.ping(p, k);
      if (k > 0 && (y.mv || k > 0.6)) Sound.play('beep', k);
    }
  }
  function metalDig() {
    const at = Detect.at,
      y = Town.you,
      M = S.metal,
      i = metalMap().indexOf(at);
    if (!at || i < 0 || M.done.includes(i) || digging === at) return; // one press, one hole
    digging = at;
    y.ry = Math.atan2(at[0] - y.x, at[1] - y.z);
    const [x, py] = World.project(at[0], World.y(...at) + 0.3, at[1]);
    for (let j = 0; j < 3; j++) later(j * 0.42, () => (j || gesture(y, 'dig', 1.36), Sound.play('thud'), burst(x, py, '#9a6b4a', 9), buzz(10)));
    later(1.3, () => {
      // only now is it dug up: whoever closes the page halfway finds it still there
      M.done.push(i);
      M.n++;
      const L = TREASURES.filter((q) => q.metal && !S.gems[q.id]),
        lucky = L.length && M.last !== S.total && (M.n === 3 || M.dry > 13 || (M.n > 3 && Math.random() < 0.07)),
        r = Math.random();
      M.dry = lucky ? 0 : M.dry + 1;
      if (lucky) M.last = S.total;
      Detect.show(null);
      if (lucky) treasure(L[0].id);
      else if (M.n !== 1 && r < 0.5) Town.tossed(rnd(SCRAP), 'icon:s-');
      else {
        const big = r > 0.93,
          n = Math.round(avg() * (big ? 9 : 2 + Math.random() * 2));
        earn(n);
        gesture(y, 'pick', 1.5);
        Sound.play('find');
        burst(x, py, '#ffd24d', big ? 30 : 14);
        float(x, py - 30, '+' + num(n), '#ffe27a', big ? 28 : 24);
        if (big) toast('An old purse, full of coins!', 'icon:coin');
      }
      if (M.done.length === metalMap().length) later(3, () => toast('That’s everything for today!', 'icon:detector'));
      save();
    });
  }
  // Rusty likes you: here is your own
  function detectorGift() {
    if (S.metal.got) return;
    if (!canWalk()) return later(2, detectorGift); // not over a page, the cafe at work or your sleep
    talk('<div class="tale toolGift"><i data-i="icon:detector:130"></i><p>This was my first one. It’s yours now, mate!</p><p>Walk around town. Faster beeps mean you’re getting closer.</p></div><button class="go">Thank you!</button>', 'rusty', 'A metal detector!');
    Sound.play('star');
    $('talk').onclick = (e) => {
      if (!e.target.closest('.go')) return;
      endTalk();
      Object.assign(S.metal, { got: 1, on: 1 });
      gesture(Town.you, 'cheer', 1.4);
      save();
      nav();
    };
  }
  // Iris likes you: a camera of your own
  function cameraGift() {
    if (S.snap.got) return;
    if (!canWalk()) return later(2, cameraGift);
    talk('<div class="tale toolGift"><i data-i="icon:camera:130"></i><p>It’s a bit dented, but it’s been everywhere.</p><p>Try a photo of your café from the front. I’ll have another idea tomorrow.</p></div><button class="go">Thank you!</button>', 'iris', 'A camera!');
    Sound.play('star');
    $('talk').onclick = (e) => {
      if (!e.target.closest('.go')) return;
      endTalk();
      S.snap.got = 1;
      gesture(Town.you, 'cheer', 1.4);
      save();
      nav();
    };
  }
  // what she would love today; nothing more once it is done
  function photoWish() {
    const P = S.snap;
    if (P.day !== S.total) {
      const can = SHOTS.filter((s) => !s.on || s.on(S, weather()));
      let L = can.filter((s) => !P.done.includes(s.id));
      if (!L.length) (P.done = []), (L = can.filter((s) => s.id !== P.id));
      P.day = S.total;
      P.id = P.n ? L[(S.total * 7 + 3) % L.length].id : 'cafe'; // the first one is easy
    }
    return P.paid === S.total ? null : SHOTS.find((s) => s.id === P.id);
  }
  function camera_() {
    if (Fish.on && Fish.free) Fish.leave();
    if (!canWalk() || Fish.on || Photo.on || phase === 'open') return;
    Sound.play('tap');
    joy = null;
    jobs.length = 0;
    Town.you.path = [];
    Detect.show(null);
    Photo.open({
      first: !S.snap.n,
      you: () => Town.you,
      pals: () => [...Town.pals, ...(Town.host ? [Town.host] : [])],
      inside: () => Room.here(Town.you.x) || inside(Town.you.x),
      // the room you are in: its walls, and where furniture stands
      room() {
        const x = Town.you.x;
        return Room.here(x) ? { OX: Room.OX, W: Room.w, D: Room.d, back: -Room.BACK, shut: Room.shut } : Nest.here(x) ? { OX: Nest.OX, W: Nest.W, D: Nest.D, back: 0, shut: Nest.shut } : Shops.here(x) ? { OX: Shops.OX, W: Shops.W, D: Shops.D, back: 0, shut: () => false } : null;
      },
      eve: () => phase === 'evening' || isNight(), // from sunset on, as the clock and the sky say
      icons,
      gesture,
      draw: () => draw(0),
      sound: (k) => Sound.play(k),
      date: () => `${SEASONS[S.season].name} ${S.dayIn + 1}`,
      name: () => S.name,
      ask: photoWish,
      paid(a) {
        S.snap.paid = S.total;
        S.snap.done.push(a.id);
        S.pts.iris = (S.pts.iris || 0) + 1;
        // The print shows the gift, so there is no separate delivery animation.
        const gift = basketFrom('iris');
        save();
        return gift;
      },
      done() {
        S.snap.n = Math.max(1, S.snap.n);
        save();
        nav();
      },
    });
    nav();
  }
  function dig() {
    const at = Dig.at,
      y = Town.you;
    if (!at || S.dug.day === S.total || digging === at) return;
    digging = at;
    y.ry = Math.atan2(at[0] - y.x, at[1] - y.z);
    const [x, py] = World.project(at[0], World.y(...at) + 0.3, at[1]);
    for (let i = 0; i < 3; i++) later(i * 0.42, () => (i || gesture(y, 'dig', 1.36), Sound.play('thud'), burst(x, py, '#9a6b4a', 9), buzz(10)));
    later(1.3, () => {
      S.dug.day = S.total;
      const L = gemsOf('dig').filter((t) => !t.metal && !S.gems[t.id]),
        lucky = L.length && (!haveOf('dig') || S.dug.dry > 1 || Math.random() < 0.4);
      S.dug.dry = lucky ? 0 : S.dug.dry + 1;
      Dig.show(null);
      if (lucky) return treasure(rnd(L).id);
      const n = Math.round(avg() * 5); // there is something every day, so less than a morning at the cafe
      earn(n);
      Sound.play('find');
      burst(x, py, '#ffd24d', 20);
      float(x, py - 30, '+' + num(n), '#ffe27a', 24);
      save();
    });
  }
  const nestNow = () => {
    LOOK.cafe = { wall: WALLS.find((w) => w.id === S.wall) || WALLS[0], floor: FLOORS.find((f) => f.id === S.floor) || FLOORS[0], stage: Cafe.stageOf(S.own) };
    Nest.build({ tint:S.tint,size: S.nest.size, put: S.nest.put, loose: phase === 'decor' && Decorate.home, pets: S.pet ? 1 : 0, bed: S.care.bed, gems: S.gems, season: S.paintSeason ?? S.season, wall: WALLS.find((w) => w.id === S.nest.wall) || WALLS[0], floor: FLOORS.find((f) => f.id === S.nest.floor) || FLOORS[0] });
    // what found no room any more (a longer shelf, a bed for your pet) is in its box, and free for the cafe
    const L = Nest.now.decor,
      out = S.nest.put.filter((p) => p.id !== 'hpet' && !L.some((q) => q.id === p.id));
    // A new treasure can take a trinket's spot without sending anything to the box.
    // Keep the spot we actually found for it, even if every piece still fits.
    const moved = S.nest.put.some(p => {
      const q = L.find(o => o.id === p.id);
      return q && (p.x !== q.x || p.z !== q.z || (p.r || 0) !== q.r || p.s !== q.s || p.i !== q.i);
    });
    if (!out.length && !moved) return;
    S.nest.put = [...L.map(p => ({ ...p })), ...S.nest.put.filter((p) => p.id === 'hpet' && !L.some((q) => q.id === 'hpet'))];
    boxedNow(out);
  };
  // furniture that had to make room: say so, or somebody looks for it
  const boxedNow = (L) => L.length && toast(L.length > 1 ? `${L.length} pieces are back in your box` : 'This one is back in your box', 'decor:' + L[0].id);
  // the shop you are about to walk into: its room, and its owner behind the counter
  function shopNow(id) {
    Shops.build(id, { sample: id === 'work' && !S.own.table2 ? [S.tset, S.cset] : null, pig: id === 'bank' ? S.bank.pig : 0, season: S.paintSeason ?? S.season, pets: PETS.filter((p) => !S.pets[p.id]).slice(0, 4).map((p) => p.id) });
    const { who, owner } = Shops.theme,
      k = KEEPERS.find((k) => k.id === who);
    if (Town.host) Town.kill(Town.host);
    const b = (Town.host = Town.body(k?.look || who, Shops.OX + owner[0], owner[1], 0));
    b.k = k;
    b.r = REG[who];
    b.host = 1;
    b.lift = Shops.theme.lift || 0;
    deals();
  }
  const inside = (x) => Nest.here(x) || Shops.here(x);
  let toBuild = null; // building work bought in the shop
  // you went somewhere else than out of the door: only the words, no trip to it some time later
  function skipBuilt() {
    if (toBuild) later(0.6, toBuild.says);
    toBuild = null;
  }
  function seeBuilt(id, says) {
    const at = Projects.SITES[id].sign;
    if (bench) stand(); // nobody hammers sitting down
    const done = () => (freeYou(), says()); // a new fence may have closed round you
    if (Math.hypot(Town.you.x - at[0], Town.you.z - at[1]) < 5) Projects.raise(id, done);
    else Town.travel({ at: [at[0] - 0.8, at[1] + 0.5, Math.PI], then: () => Projects.raise(id, done) });
  }
  // through a door, one way or the other, behind the dark. id: which building; then: once you stand in it
  const swings = () => !calm && (location.hash !== '#test' || Doors.seen); // tests go straight through, except the one that looks at the doors
  function doorway(enter, id = 'home', then) {
    const y = Town.you;
    if ($('veil').classList.contains('on') || Doors.busy) return;
    if (enter && swings() && !inside(y.x)) {
      if (bench) stand();
      // you are seen walking in; the white comes with your last step
      const go = () => (['morning', 'evening'].includes(phase) ? through(1, id, then) : Doors.finish());
      if (Doors.play(id, 'in', y, go)) {
        Fish.leave();
        dest = onArrive = null;
        view.close = T + 1.6;
        return;
      }
    }
    through(enter, id, then);
  }
  function through(enter, id, then) {
    const v = $('veil');
    v.classList.add('on');
    Sound.play('bell');
    Fish.leave(); // the rod stays at the water
    dest = null;
    setTimeout(() => {
      v.classList.remove('on');
      Doors.finish();
      const y = Town.you,
        room = id === 'home' ? Nest : Shops,
        s = STOPS.find((s) => s.id === id);
      if (bench) stand(); // and whoever sat beside you gets up too
      y.sit = 0;
      walk = true;
      leftShelf = null;
      pointTables = 0;
      if (enter) id === 'home' ? (skipBuilt(), nestNow()) : shopNow(id);
      [y.x, y.z] = enter ? [room.OX, room.D - 0.9] : s.at;
      y.y = World.y(y.x, y.z);
      y.ry = y.R.g.rotation.y = enter ? Math.PI : id === 'home' ? 0.1 : s.at[2] - Math.PI;
      y.path = [];
      y.vx = y.vz = 0;
      for (const o of Pets.all) if (o.along) o.fetch = 1;
      if (!enter && Town.host) Town.host = void Town.kill(Town.host);
      near = null;
      Doors.shut(enter ? null : id);
      if (swings()) {
        // a few steps in from the door, or out of it into the street
        if (enter) (y.z = room.D + 0.3), reach(room.OX, room.D - 0.9, 0.1);
        else Doors.play(id, 'out', y, null, s.at);
      }
      room.light();
      camera(1);
      nav();
      pressT = T + 0.4; // a second, impatient press on the big button does not lead straight out again
      if (enter && id === 'home' && !S.hints.nest) (S.hints.nest = 1), later(0.8, () => !busy() && phase !== 'decor' && toast(Object.keys(S.gems).length ? 'Tap a treasure' : 'Your treasures will go on the shelf', 'icon:gem'));
      if (enter && id !== 'home') welcome(!!then);
      if (toBuild && !enter && id !== 'home') {
        const b = toBuild;
        toBuild = null;
        later(0.4, () => (canWalk() ? seeBuilt(b.id, b.says) : b.says()));
      }
      then?.();
    }, 260);
  }
  const visit = (s) => {
    if (s.id === 'board') return sheet('notices');
    if (s.id === 'home' || Shops.THEMES[s.id]) return doorway(1, s.id);
    if (swings()) Doors.play(s.id, 'peek', Town.you);
    sheet(s.page);
  };
  // the front door of your cafe, or a tap on the house
  function visitCafe() {
    if (swings()) Doors.play('cafe', 'peek', Town.you);
    $(phase === 'morning' ? 'main' : 'cafeBtn').click();
  }
  // doors you can walk into where you are: those a tap would open as well
  const openDoors = () => (['morning', 'evening'].includes(phase) ? ['cafe', ...STOPS.filter((s) => Doors.LOOK[s.id] && s.page && s.id !== 'cafe' && stopUp(s)).map((s) => s.id)] : []);
  function walkIn(y, dx, dz, dt) {
    if (inside(y.x)) {
      // out again: straight on over the doormat
      const room = Nest.here(y.x) ? Nest : Shops;
      outT = y.z > room.D - 0.05 && dz > Math.abs(dx) * 1.2 && Math.abs(y.x - room.OX) < 1 ? outT + dt : 0;
      if (outT > 0.09) (outT = 0), goOut();
      return;
    }
    const id = Doors.near(y, dx, dz, dt, openDoors());
    if (id) halt(y), id === 'cafe' ? visitCafe() : visit(STOPS.find((s) => s.id === id));
  }
  let outT = 0;
  // which stands hold something new that you can pay for
  // what can be paid for right now on a stand; pet food always can, so it does not count
  const onSale = (stand) => stand === 'save' ? [] : [...SHELF[stand]().matchAll(/class="buy " data-\w+="([^"]+)"/g)].map((m) => m[1]).filter((id) => !Decor.BY[id]?.copyOf && !['kib', 'bis', 'stew', 'feast'].includes(id));
  function deals() {
    Shops.deals = Object.fromEntries(Shops.stands.map((s) => [s.id, !!SHELF[s.id] && onSale(s.id).some((id) => !S.saw[id])]));
  }
  // the owner looks up when the bell rings
  function welcome(direct) {
    const b = Town.host;
    later(0.5, () => {
      if (b !== Town.host || !Shops.here(Town.you.x) || phase === 'decor') return;
      Greet.play(b, 'hi', 'wave', 1.3);
      if (Shops.id === 'bank' && !S.bank.at) {
        // an account, and the first few coins in it
        Object.assign(S.bank, { in: BANK.START, at: Date.now() });
        S.saw['welcome:bank'] = 1;
        save();
        Shops.feed();
        later(0.5, () => Sound.play('coin'));
        return readLine(b, `This pig is yours! I put ${BANK.START} coins in it.`);
      }
      // A wave is enough on return visits. Leave a direct trip to a
      // friend or a particular shelf free of a second conversation.
      const tables = Shops.id === 'work' && !S.own.table2;
      const key = 'welcome:' + Shops.id;
      if (direct || sheetOn || talkOn || reader.open || S.saw[key] || (!tables && b.r && storyDue(b.r))) return;
      S.saw[key] = 1;
      readLine(b, tables ? 'I’ve got a second table that’ll fit your café.' : rnd(timely(SHOPTALK[Shops.theme.who].hi, ...nowIs())));
      save();
    });
  }
  // the owner is glad about every sale
  function sold(placing) {
    later(0.1, () => Shops.here(Town.you.x) && deals());
    const b = Town.host;
    if (!b || !Shops.here(Town.you.x)) return;
    Greet.play(b, 'ha', 'cheer', 1.4);
    // A table or appliance leads straight to placement. Leave its handles clear.
    if (!placing) say(b, rnd(SHOPTALK[Shops.theme.who].sold));
  }
  // walk up to a stand and look at what is on it
  function toStand(id) {
    const s = Shops.stands.find((s) => s.id === id);
    if (s && !Shops.theme.seat && Shops.here(Town.you.x)) return (dest = onArrive = null), toSection(id); // what is for sale opens at once
    if (s) reach(Shops.OX + s.at[0], s.at[1], 0.25, () => (Shops.theme.seat ? salon(id) : sheet('shelf', id)), null, [Shops.OX + s.x, s.z]);
  }
  // the first visit to Burl is about one thing: your second table
  const firstTableTrip = () => Shops.id === 'work' && tableMorning() && !S.own.table2 && canPay(UPGRADES[0].cost);
  const standsNow = () => firstTableTrip() ? Shops.stands.filter((s) => s.id === 'tables') : Shops.stands;
  // from one stand straight to the next: the paper turns at once, and you walk over behind it
  let sidestep = null, leftShelf = null, pointTables = 0;
  function toSection(id) {
    const s = Shops.stands.find((s) => s.id === id);
    if (!s || (sheetOn && page === 'shelf' && id === shelfOn)) return;
    Sound.play('tap');
    pointTables = 0;
    sidestep = s;
    sheet('shelf', id);
  }
  function stepAside(dt) {
    const y = Town.you,
      s = sidestep,
      dx = Shops.OX + s.at[0] - y.x,
      dz = s.at[1] - y.z,
      d = Math.hypot(dx, dz),
      n = Math.min(d, dt * 6);
    sheetT = T; // keep drawing while you walk
    y.mv = 1;
    if (d > 0.05) (y.x += (dx / d) * n), (y.z += (dz / d) * n), (y.ry = Math.atan2(dx, dz));
    if (d - n > 0.05) return;
    sidestep = null;
    halt(y);
    y.ry = Math.atan2(Shops.OX + s.x - y.x, s.z - y.z);
  }
  // from anywhere (a goal, a page of the menu) straight to the right stand of the right shop
  function goShop(where, forPet) {
    const [id, stand] = where.split('.'),
      s = STOPS.find((s) => s.id === id);
    if (phase === 'decor') leaveDecor();
    if (Fish.free) Fish.leave();
    if (phase === 'open' || !canGo()) return toast('After closing!', 'icon:cup');
    if (!stopUp(s)) return toast('Not open yet', 'icon:cup');
    const outfit = where === 'cot1.hats' && (forPet || petFitting?.id);
    petFitting = null;
    closeSheet();
    const browse = () => {
      if (outfit && S.pets[outfit] && Shops.id === 'cot1' && Shops.here(Town.you.x)) petFitting = {id:outfit};
      toStand(stand);
    };
    if (Shops.here(Town.you.x) && Shops.id === id) return stand && browse();
    doorway(1, id, stand && (() => later(0.35, browse)));
  }
  // out of your house or a shop, from wherever you stand in it
  const goOut = () => doorway(0, Nest.here(Town.you.x) ? 'home' : Shops.id);
  // a tap on the ground in front of the house
  const outFront = (q, room) => q && q[1] > room.D + 0.15;
  const canGo = () => ['morning', 'evening'].includes(phase) && !Fish.on && !busy() && !Bond.on;
  // a pet beside you in your house or a shop
  function tapPet(px, py) {
    let best = null,
      bd = 34;
    for (const b of Pets.all) {
      if (!b.g.visible) continue;
      const [x, y, f] = World.project(b.x, b.y + 0.4, b.z),
        d = Math.hypot(x - px, y - py);
      if (f && d < bd) (bd = d), (best = b);
    }
    if (best) reach(best.x, best.z, 1.1, () => stroke(best), best, [best.x, best.z]);
    return !!best;
  }
  // a tap inside a shop
  function tapShop(px, py) {
    if (!Care.game.on && Shops.petAt(px, py, Town.you)) return buzz(8);
    const g = Shops.at(px, py);
    if (!g?.stand && !g?.owner && tapPet(px, py)) return;
    if (g?.stand?.id === 'pets') return reach(Shops.OX + g.stand.at[0], g.stand.at[1], .25);
    if (g?.stand) {
      if (firstTableTrip() && g.stand.id !== 'tables')
        return (pointTables = T + 3), Sound.play('tap');
      return Sound.play('tap'), toStand(g.stand.id);
    }
    if (g?.owner) return toHost();
    const q = World.pick(px, py);
    if (g?.out || outFront(q, Shops)) return goOut();
    if (q) reach(...Shops.collide(q[0], q[1]), 0.1);
  }
  // Is a wave enough? For guests strolling about always; for a friend the first time each day, unless there is something to hand over or to talk about.
  const greets = (b) => {
    const id = (b.r || b.k)?.id;
    if (b.host || (b.mine && Bond.on?.b === b)) return false;
    if (!id) return true;
    return !!b.r && !S.chatted.includes(id) && !(S.errand && !S.errand.done && S.errand.who === id) && !(id === 'finlo' && S.finlo < 3) && S.letter?.to !== id && Life.gifter !== b && !storyDue(b.r);
  };
  const toHost = () => Town.host && reach(Shops.OX + Shops.theme.owner[0], 2.6, 0.3, () => Town.talk(Town.host), null, [Town.host.x, Town.host.z]);
  const homely = {
    bed: { word: 'Sleep', pic: 'moon', fn: () => (phase === 'morning' && isNight() && (S.dayIn === DAYS_PER_SEASON - 1 || contestOn()?.mine) ? ((clock = CLOSE * DAY_LEN), dawn(), nightfall()) : phase === 'evening' || (phase === 'morning' && isNight()) ? sleep() : (toast('You can sleep here from 6:40 pm.', 'icon:moon'), emote(Town.you, 'question', 1.4))) },
    wear: {
      word: 'Wardrobe',
      pic: 'star',
      fn: () => sheet('wear'),
    },
    gems: { word: 'Treasures', pic: 'star', fn: () => ($('toast').classList.remove('on'), sheet('home')) },
    pet: { word: 'Pets', pic: 'star', fn: () => sheet('pets') },
    out: { word: 'Go out', pic: 'door', fn: () => doorway(0) },
  };
  const KEEP = 'This is where you keep your treasures';
  // a tap inside your house
  function tapHome(px, py) {
    const g = Nest.at(px, py);
    if (g?.gem) {
      const { id } = g.gem,
        t = Treasure.BY[id];
      Sound.play('tap');
      Nest.show(g.gem);
      reach(Nest.OX + g.gem.at[0], g.gem.at[1], 0.2);
      toast(t.name + ' · ' + gemReason(t), `gem:${id}`, 1);
      S.hints.shelf = 1;
      return;
    }
    if ((!g || ['out', 'pet', 'gems'].includes(g.spot?.id)) && tapPet(px, py)) return; // a pet at the door or in its bed is still a pet
    if(!g)for(const p of Nest.now.decor){
      if(p.id!=='htoy'&&p.id!=='htrain')continue;
      const box=p.id==='htoy',[x,y,on]=World.project(Nest.OX+p.x,box?.5:.18,p.z);
      if(!on||Math.hypot(px-x,py-y)>(box?29:39))continue;
      const key=box?'toyAt':'trainAt';
      if(performance.now()-(Decor[key]??-5000) < (box?1150:3000))return;
      if(!calm)Decor[key]=performance.now();
      Sound.play(box?'plop':'bell');emote(Town.you,box?'heart':'note',1.4);return;
    }
    if (g?.spot.id === 'out') return goOut();
    if (g?.spot.id === 'gems') Sound.play('tap'), toast(KEEP, 'icon:gem', 1);
    if (g) return reach(Nest.OX + g.spot.at[0], g.spot.at[1], 0.25, homely[g.spot.id].fn, null, [Nest.OX + g.spot.x, g.spot.z]);
    const q = World.pick(px, py);
    if (outFront(q, Nest)) return goOut();
    if (q) reach(...Nest.collide(q[0], q[1]), 0.1);
  }
  // the evening of the contest: three steps and a prize
  function podium(then) {
    const c = S.contest,
      L = ranks(c),
      place = L.findIndex(([w]) => w === 'you'),
      coins = Math.round(avg() * [45, 18, 9, 4][place]),
      piece = place === 0 && FISHSET.find((id) => !S.clothes[id]);
    c.place = place;
    earn(coins);
    if (place !== 0 && !S.gems['t-medal']) later(1.5, () => treasure('t-medal'));
    if (place === 0) {
      S.cups++;
      if (!S.gems['t-cup']) treasure('t-cup');
      if (piece) S.clothes[piece] = 1;
      else parcelFor('icon:fish', 'You won the fishing contest', 1, 1);
    }
    xpPart([0.2, 0.1, 0.06, 0.04][place]);
    save();
    Sound.play(place ? 'heart' : 'star');
    const won = piece && CLOTHES.find((x) => x.id === piece);
    card(`<h2>${['You won!', 'Second place!', 'Third place!', 'So close!'][place]}</h2><div class="podium">${[1, 0, 2]
      .map((i) => `<div class="p${i}"><i data-i="folk:${L[i][0]}:84"></i><b>${i + 1}</b><span>${L[i][1]} cm</span></div>`)
      .join('')}</div>${won ? winCard({ i: `wear:${piece}:96`, t: won.name, s: `Fisherman’s set, ${FISHSET.filter((id) => S.clothes[id]).length} of 4` }) : ''}<div class="stats"><div><i data-i="icon:coin:34"></i><b>+${num(coins)}</b></div>${place || piece ? '' : '<div><i data-i="icon:parcel:34:gold"></i><b>1</b></div>'}</div><button class="go" id="okay">Lovely</button>`);
    nav(); // the big button does not lie over the winners
    if (inside(Town.you.x)) camera(1);
    $('card').onclick = (e) => {
      if (e.target.closest('#okay')) Sound.play('tap'), then();
    };
  }
  /* ---------- the mirror: who you are ---------- */
  const HERE = [-3.1, 4.3];
  const GLASS = [-2.6, -16.6]; // where the mirror finds you: on the beach, the bay behind
  let wornAt = -1e4;
  let mir = null, // { tab, me, then, back }
    mirOffAt = -1e4; // when it was put away
  // the second half of a double tap on its buttons must not press what appears underneath
  for (const k of ['pointerdown', 'click']) document.addEventListener(k, (e) => performance.now() - mirOffAt < 450 && !atOnce && (k !== 'click' || e.detail) && e.stopPropagation(), true);
  function mirror(then) {
    const y = Town.you;
    mir = { history: [], tab: 'hair', then, first: !S.mirror, was: [y.x, y.z, y.ry], phase, walk, hat: S.hat, turn: 0 };
    S.me ||= Me.PLAIN;
    phase = 'me';
    walk = false;
    dest = null;
    careOff();
    $('hud').hidden = $('nav').hidden = $('main').hidden = $('act').hidden = true;
    LOOK.hat = null; // the hair is to be seen
    looks();
    camera(1);
    $('me').hidden = false;
    mirrorPage();
  }
  // the salon: only the hair, and only for coins. Nothing is yours until it is paid
  const CUT = { hair: 250, colour: 150 },
    mine = () => mir?.me ?? S.me,
    cutCost = () => {
      const a = Me.read(S.me),
        b = Me.read(mir.me);
      return (a.hair !== b.hair ? CUT.hair : 0) + (a.colour !== b.colour ? CUT.colour : 0);
    };
  function salon(tab) {
    const y = Town.you,
      b = Town.host,
      T = Shops.theme;
    mir = { tab, me: S.me || Me.PLAIN, was: [y.x, y.z, y.ry], phase, walk, turn: 0, at: [Shops.OX + T.seat[0], T.seat[1]] };
    phase = 'me';
    walk = false;
    dest = null;
    $('hud').hidden = $('nav').hidden = $('main').hidden = $('act').hidden = true;
    LOOK.hat = null;
    $('toast').classList.remove('on');
    if (b) (b.x = Shops.OX + T.side[0]), (b.z = T.side[1]), (b.ry = b.R.g.rotation.y = T.side[2]), (b.wait = 1e9);
    looks();
    camera(1);
    $('me').hidden = false;
    mirrorPage();
  }
  // out of the chair; done: it is paid for
  function salonOff(done) {
    const cost = cutCost();
    if (done && cost && !pay({ coins: cost })) return;
    const m = mir,
      T = Shops.theme,
      b = Town.host,
      up = () => {
        if (mir !== m) return;
        mir = null;
        LOOK.me = S.me;
        wearNow(S);
        Town.dress();
        const y = Town.you;
        y.sit = 0;
        [y.x, y.z] = m.was;
        y.ry = 0;
        Shops.turn = 0;
        if (b) (b.x = Shops.OX + T.owner[0]), (b.z = T.owner[1]), (b.ry = 0), (b.wait = 0), (b.act = null);
        phase = m.phase;
        walk = m.walk;
        $('hud').hidden = false;
        hudWas = '';
        hud();
        nav();
        camera(1);
        if (!done || !cost) return;
        gesture(y, 'cheer', 1.4);
        Sound.play('perfect');
        const [px, py] = World.project(y.x, 2, y.z);
        burst(px, py, '#ffd24d', 30);
        sold();
      };
    $('me').hidden = true;
    $('me').innerHTML = '';
    mirOffAt = performance.now();
    if (!done || m.me === S.me) return up();
    S.me = m.me;
    save();
    if (!cost || calm) return up();
    // snip, snip, snip
    m.turn = Shops.turn = Town.you.ry = 0;
    if (b) gesture(b, 'snip', 2.2);
    const c = Me.COLOUR[Me.read(S.me).colour];
    for (let i = 0; i < 6; i++)
      later(0.25 + i * 0.3, () => {
        if (mir !== m) return;
        Sound.play('snip');
        const y = Town.you,
          [px, py] = World.project(y.x + (i % 2 ? 0.35 : -0.35), 1.75, y.z);
        burst(px, py, c, 7);
      });
    later(2.3, up);
  }
  // another cafe was put in place of this one: you look and dress as you did there
  function asSaved() {
    wearNow(S);
    Town.dress();
  }
  function looks() {
    LOOK.me = mine();
    Town.dress();
    const y = Town.you;
    [y.x, y.z] = mir.at || GLASS;
    if (mir.at) (Shops.turn = mir.turn), (y.sit = 1);
    y.y = World.y(y.x, y.z);
    y.path = [];
    y.ry = y.R.g.rotation.y = mir.turn;
  }
  function mirrorPage() {
    const tones = ['Chestnut','Charcoal','Light brown','Honey','Blonde','Ginger','Silver','Rose','Sky blue','Lilac','Leaf green','Dark brown','Berry','Teal','Sand'];
    const m = Me.read(mine()),
      { tab } = mir,
      cost = mir.at ? cutCost() : 0,
      put = (k, v) => Me.write({ ...m, [k]: v }),
      dot = (L, k) => L.map((c, i) => `<button class="blot" data-me="${put(k, i)}" aria-pressed="${m[k] === i}" aria-label="${k} ${L === Me.COLOUR ? tones[i] : i + 1}" title="${L === Me.COLOUR ? tones[i] : k}" style="--c:${c}"></button>`).join(''),
      pic = (L, k) => L.map((v) => `<button data-me="${put(k, v)}" aria-pressed="${m[k] === v}" aria-label="${k}: ${v}"><i data-i="${k === 'look' ? 'look' : 'me'}:${put(k, v)}:${k === 'look' ? 92 : L.length > 5 ? 76 : 60}"></i></button>`).join(''),
      parts = (slot, tone, list) => {
        const ear = slot === 'ears', names = {none:'None',cat:'Cat',dog:'Puppy',lemur:'Lemur',bear:'Bear',rabbit:'Bunny',fox:'Fox',dragon:'Dragon',squirrel:'Squirrel',mouse:'Mouse'};
        return `<div class="faces ${ear ? 'tails' : 'five'}">${list.map(v => `<button data-me="${put(slot,v)}" aria-pressed="${m[slot] === v}" aria-label="${slot}: ${v}"><i data-i="${ear ? 'me' : 'tail'}:${put(slot,v)}:${ear ? 60 : 76}"></i><span>${names[v]}</span></button>`).join('')}</div>` +
          (m[slot] === 'none' ? '' : `<div class="blots fur"><button class="natural" data-me="${put(tone,-1)}" aria-pressed="${m[tone] < 0}">${ear || !['dragon','rabbit','mouse','lemur'].includes(m.tail) ? 'Match hair' : 'Natural'}</button>${dot(Me.COLOUR,tone)}</div>`);
      },
      tabs = mir.at ? { cut: 'Haircut', dye: 'Colour', skin:'Skin', eyes:'Eyes', ears:'Ears', tail:'Tail', marks:'Extras' } : { hair: 'Hair', skin: 'Skin', eyes: 'Eyes', ears: 'Ears', tail: 'Tail', marks: 'Extras' },
      html = {
        hair: () => `<div class="blots">${dot(Me.COLOUR, 'colour')}</div><div class="faces">${pic(Me.HAIR, 'hair')}</div>`,
        cut: () => `<div class="faces">${pic(Me.HAIR, 'hair')}</div>`,
        dye: () => `<div class="blots big">${dot(Me.COLOUR, 'colour')}</div>`,
        skin: () => `<div class="blots big">${dot(Me.SKIN, 'skin')}</div>`,
        eyes: () => `<div class="blots">${dot(Me.EYES, 'eyes')}</div><div class="faces three">${pic(Me.LOOKS, 'look')}</div>`,
        ears: () => parts('ears', 'fur', Me.EARS),
        tail: () => parts('tail', 'plume', Me.TAILS),
        marks: () =>
          `<div class="faces tails extras">${Object.entries(Me.MARKS)
            .map(([k, n]) => {
              const on = m.marks.includes(k),
                v = put('marks', on ? m.marks.replace(k, '') : m.marks + k);
              return `<button data-me="${v}" aria-pressed="${on}"><i data-i="look:${put('marks', on ? m.marks : m.marks + k)}:60"></i><span>${n}</span></button>`;
            })
            .join('')}</div>`,
      };
    const e = $('me'),
      old = e.querySelector('.opts')?.scrollTop || 0,
      left = e.querySelector('.blots')?.scrollLeft || 0;
    if (!e.firstChild) {
      e.innerHTML = `<div class="spin"></div><section role="dialog" aria-label="Who are you?"><input id="who" maxlength="12" autocomplete="off" enterkeyhint="done" placeholder="Your name" aria-label="Your name" value="${esc(S.you)}"${mir.at ? ' hidden' : ''}><div class="tabs"></div><div class="opts"></div><div class="row">${mir.at ? '<button class="go alt" data-no>Never mind</button>' : '<button class="go alt" data-dice>Surprise me</button>'}<button class="go" data-ok>${mir.first ? 'That’s me!' : 'Done'}</button></div></section>`;
      const g = e.firstChild;
      if (!mir.at) {
        mir.history ||= [];
        g.insertAdjacentHTML('afterend','<div class="mirrorTools"><button data-undo aria-label="Undo last edit">↶ Undo</button><button data-turn aria-label="Turn a quarter turn">↻ Turn</button></div>');
      }
      let at = null;
      g.onpointerdown = (v) => {
        if (!v.isPrimary) return; // one finger turns you
        at = v.clientX;
        g.setPointerCapture(v.pointerId);
      };
      g.onpointermove = (v) => {
        if (at === null || !v.isPrimary) return;
        if (v.pointerType === 'mouse' && !v.buttons) return void (at = null);
        mir.turn += (v.clientX - at) * 0.012;
        at = v.clientX;
        Town.you.ry = Town.you.R.g.rotation.y = mir.turn;
        if (mir.at) Shops.turn = mir.turn;
      };
      g.onpointerup = g.onpointercancel = (v) => v.isPrimary && (at = null);
    }
    e.querySelector('.tabs').innerHTML = Object.entries(tabs)
      .map(([k, n]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${n}</button>`)
      .join('');
    if (mir.at) (e.querySelector('[data-ok]').innerHTML = cost ? `Pay<i data-i="icon:coin:28"></i>${num(cost)}` : mir.me !== S.me ? 'Save look' : 'Keep mine'), icons(e.querySelector('.row'));
    const o = e.querySelector('.opts');
    const undo = e.querySelector('[data-undo]');
    if (undo) undo.disabled = !mir.history.length;
    o.innerHTML = html[tab]();
    if (tab === 'hair' || tab === 'dye') o.querySelector('.blots').insertAdjacentHTML('afterend', '<small class="toneName" aria-live="polite">'+tones[m.colour]+'</small>');
    icons(o);
    o.scrollTop = old;
    if (left && o.querySelector('.blots')) o.querySelector('.blots').scrollLeft = left;
  }
  $('me').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !mir) return;
    const d = b.dataset;
    if ('turn' in d) {
      mir.turn += Math.PI / 2;
      Town.you.ry = Town.you.R.g.rotation.y = mir.turn;
      return;
    }
    if ('undo' in d) {
      if (mir.history?.length) {
        S.me = mir.history.pop();
        looks();
        mirrorPage();
      }
      return;
    }
    if ('no' in d) return salonOff();
    if ('ok' in d) return mir.at ? salonOff(1) : mirrorOff();
    Sound.play('tap');
    if (d.tab) {
      if ((d.tab === 'tail') !== (mir.tab === 'tail')) Town.you.ry = mir.turn = d.tab === 'tail' ? 2.5 : 0; // to see what you choose
      mir.tab = d.tab;
      $('me').querySelector('.opts').scrollTop = 0;
    } else {
      if (mir.at) mir.me = d.me;
      else {
        const next = 'dice' in d ? Me.surprise() : d.me;
        if (!next || S.me === next) return;
        mir.history.push(S.me);
        if (mir.history.length > 48) mir.history.shift();
        S.me = next;
      }
      looks();
      if ('dice' in d) gesture(Town.you, 'cheer', 1);
    }
    mirrorPage();
  });
  function mirrorOff() {
    const m = mir,
      y = Town.you;
    S.you = $('who').value.trim() || YOU;
    S.mirror = 1;
    $('me').hidden = true;
    $('me').innerHTML = '';
    mirOffAt = performance.now();
    mir = null;
    wearNow(S);
    Town.dress();
    Sound.play('perfect');
    save();
    phase = m.phase;
    walk = m.walk;
    if (m.then) return m.then();
    const v = Town.you;
    [v.x, v.z] = m.was;
    v.y = World.y(v.x, v.z);
    v.ry = v.R.g.rotation.y = 0;
    $('hud').hidden = false;
    hudWas = '';
    hud();
    nav();
    camera(1);
    gesture(v, 'cheer', 1);
  }
  /* ---------- the intro: five seconds, from the clouds over both coves down to the cafe door. A tap skips it ---------- */
  const INTRO = 5,
    curve = (L) => new THREE.CatmullRomCurve3(L.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  let FLY = null,
    SEE = null; // the way the camera flies, and what it looks at
  function ashore(then) {
    const y = Town.you;
    phase = 'arrive';
    walk = false;
    [y.x, y.z] = [-7.1, -1];
    y.y = World.y(y.x, y.z);
    y.ry = y.R.g.rotation.y = 0.5;
    y.path = [[-6.4, 2.6], HERE];
    arrival = { t: 0, k: 0, then: typeof then === 'function' && then };
    const up = World.y(...HERE);
    FLY = curve([[46, 30, 34], [23, 18, 24], [5, 9.4, 13.6], [HERE[0], up + 6.8, HERE[1] + 10.8]]);
    SEE = curve([[10, 0, -20], [-1, 2, -15], [-3, 2.8, -11], [HERE[0], up + 2.5, HERE[1] - 6]]);
    $('hud').hidden = $('nav').hidden = $('main').hidden = true;
    const e = $('intro');
let n = 0;
    e.innerHTML = `<h1>${CAFE.split(' ').map((w) => `<b>${[...w].map((c) => `<span style="--i:${n++}">${c}</span>`).join('')}</b>`).join(' ')}</h1><p>${esc(S.name === CAFE ? S.you || '' : S.you ? `${S.you} of ${S.name}` : S.name)}</p>`;
    e.hidden = false;
    Sound.play('star');
    camera(1);
    if (calm) arrival.t = INTRO - 2; // no flight: two quiet seconds with the name
    arrival.from = arrival.t;
  }
  const skipIntro = () => arrival.t > arrival.from + 0.7 && arrived(); // the second half of a double tap on the button before is no wish to skip
  function arrived() {
    const y = Town.you;
    if (phase !== 'arrive') return;
    const { then } = arrival;
    phase = 'morning';
    walk = true;
    arrival = null;
    [y.x, y.z] = HERE;
    y.y = World.y(y.x, y.z);
    y.path = [];
    y.ry = 2.6;
    y.far = 0;
    $('intro').hidden = true;
    $('hud').hidden = false;
    hudWas = '';
    hud();
    nav();
    if (!S.gran.hello && !S.total) granHello(then);
    else if (then) then();
  }
  function tickArrive(dt) {
    const a = arrival,
      y = Town.you;
    a.t += dt;
    a.k = clamp(a.t / INTRO, 0, 1);
    if (a.t > 2.6 && !a.end && Town.go(y, dt, 3.6)) {
      a.end = 1;
      y.ry = 2.7; // turns to the cafe
      gesture(y, 'cheer', 1);
      Sound.play('perfect');
      const [x, py] = World.project(-3, 5.4, -9);
      burst(x, py, '#ffffff', 16);
    }
    if (a.t >= INTRO) arrived();
  }
  function stroll() {
    card();
    walk = true;
    if (S.total) prizes();
    bench = null;
    nav();
    if (inside(Town.you.x)) camera(1); // straight back in, not a flight across the sea
  }
  // the card with the special shows the cafe from outside, also when you stand in your house or a shop
  const outThere = () => ['morning', 'evening'].includes(phase) && !Night.on && !bench && !$('card').hidden; // in the evening it is the card of the fishing contest
  // what somebody says over an empty plate when there is something to tell: they are only passing through, for now. False: nothing to say.
  function lastWord(c) {
    const hint = GUESTS[c.who]?.hint,
      v = S.guest.visits,
      told = v[c.who] || 0,
      passing = hint && !S.here[c.who] && told < hint.length,
      best = c.reg?.id === 'finlo' && S.finlo === 1;
    if (passing) v[c.who] = told + 1;
    if (best) gesture(c.b, 'cheer', 1.6);
    if (best || passing) say(c.b, passing ? hint[told] : 'Best plate on this coast!', 5.2);
    return best || passing;
  }
  // what is in the bag, by its name: 'mushrooms'
  const findName = (k, n = 2) => FIND_NAMES[k][FIND_NAMES[k].length > 1 ? S.season : 0][n === 1 ? 0 : 1];
  // the seasonal specials you could make now: only with something to make them on, and once there has been time to gather
  const SPECIAL_DAY = 10;
  const canIntroduce = () => S.total - S.moved >= 2 && !mover();
  const specialsOpen = () => S.saw.specials || (S.total + 1 >= SPECIAL_DAY && canIntroduce());
  const specialsNow = () => (SPECIALS.filter((d) => (specialsOpen() || S.batch[d.id] > 0) && (d.season === undefined || d.season === S.season || S.batch[d.id] > 0) && hasKit(d.id) && (d.takes !== 'fish' || S.tool.rod) && (d.takes !== 'honey' || S.bag.honey || S.batch[d.id] || S.made[d.id])));
  function portions(d, count = d.plates) {
    const unit = d.id === 'woodsoup' ? 'bowl' : d.id === 'honeylatte' || d.id === 'berryfizz' ? 'cup' : 'plate';
    return `${count} ${unit}${count === 1 ? '' : 's'}`;
  }
  function menuDescription() {
    const d = SP[S.special];
    if (!d) return onMenu().map(d => esc(d.name)).join(' · ');
    const left = S.batch[d.id];
    return left ? `${esc(d.name)} · ${portions(d, left)} left` :
      `${esc(d.name)}<br>Uses ${d.n} ${findName(d.takes, d.n)} when you open.`;
  }
  function seasonal() {
    const L = specialsNow();
    if (!L.some(d => S.batch[d.id] || have(d.takes) >= d.n)) return '';
    if (S.total + 1 >= SPECIAL_DAY) S.saw.specials = 1;
    return `<details class="specialChoice"><summary>${S.special ? 'Change or remove special' : 'Add a special'}<small>Optional</small></summary><div class="extra">${L.map((d) => {
      const left = S.batch[d.id] || 0,
        got = have(d.takes),
        ok = left > 0 || got >= d.n,
        pic = `<i data-i="icon:${itemPic(d.takes, S.season)}:24"></i>`;
      return `<button data-sp="${d.id}" aria-pressed="${d.id === S.special}" ${ok ? '' : 'disabled'} aria-label="${d.name}"><i data-i="food:${d.id}:58"></i><span><b>${d.name}</b><small>${left ? `${portions(d, left)} left` : `${pic}${d.n} ${d.n > 1 ? 'make' : 'makes'} ${portions(d)}`}</small></span><em>${ok ? `<i data-i="icon:coin:20"></i>${num(menuCoins(d.id))}` : `${pic}${got}/${d.n}`}</em></button>`;
    }).join('')}</div></details>`;
  }
  // what the chosen special takes comes out of the bag when the door opens
  function cookSpecial() {
    const d = SP[S.special];
    if (!d) return void (S.special = null);
    if (!(S.batch[d.id] > 0)) {
      if (!specialsOpen() || !specialsNow().includes(d) || have(d.takes) < d.n) return void (S.special = null);
      S.bag[d.takes] -= d.n;
      S.batch[d.id] = d.plates;
      later(1.2, () => toast(`${portions(d)} of ${d.name} · ${d.n} ${findName(d.takes, d.n)} used`, 'food:' + d.id));
    }
    setBar();
    Room.kits(S.bar, S.tint);
  }
  // before opening: pick the special by its picture, and go
  // The first visit to Burl is one task. Keep unrelated recommendations
  // in their normal menus until the next shift.
  const tableMorning = () => S.total === 1 && !S.vet && !S.hints.all && S.dawn?.openXp == null && phase === 'morning';
  // Only introduce the café editor with something to place or a real first purchase.
  const cafeDecorReady = () => S.total > 0 && (S.saw.firstPlant || DECOR.some(d => S.things[d.id] ||
    (d.cost && (!d.of || S.things[d.of]) && open(d) && canPay(d.cost))));
  const lessonPlant = () => !S.things.fern ? 'fern' : !S.things.fern2 && S.nest.put.some(p => p.id === 'fern') ? 'fern2' : '';
  const firstPlant = () => S.total >= 3 && canIntroduce() && S.here.burl && !S.saw.firstPlant && lessonPlant() &&
    // An early picture (and the posy it unlocks) shouldn't cost the player the free fern.
    GuestBook.current(S).pieces.every(({p}) => p.id === 'seapic' || p.id === 'dewjar') && S.finlo !== 1 && S.finlo !== 2 && S.dawn?.openXp == null;
  function morningCard() {
    if (!SP[S.special] || (!plated() && !specialsNow().some(d => d.id === S.special && have(d.takes) >= d.n))) S.special = null;
    card(`<div class="morningChoices"><div class="top"><i data-i="icon:w-${weather()}:52"></i><div><h2>Today’s menu</h2><small class="offerNote">${menuDescription()}</small>${S.dayIn === DAYS_PER_SEASON - 1 ? `<small>${SEASONS[S.season].fest} tonight!</small>` : ''}</div></div>
  ${S.finlo === 1 ? '<p class="resumeLine">Open the café and serve Finlo. Then meet him at the quay.</p>' : ''}
  ${seasonal()}
  ${firstPlant() ? '<button class="plantLesson" data-plant><i data-i="decor:fern:48"></i><span><b>Place a free fern</b><small>Learn to decorate your café</small></span></button>' : ''}
  ${S.dawn?.openXp != null ? `<p class="resumeLine">Today so far · ${Math.max(0, S.served - S.dawn.served)} served · ${num(S.till)} coins</p>` : ''}
  </div>${S.total ? `<div class="desk">${[['menu', 'Recipes', 'icon:book'], ['staff', firstHire() && !S.saw.hiring && !firstPlant() && S.dawn?.openXp == null && S.finlo !== 1 && S.finlo !== 2 && !mover() ? 'Meet Pip' : 'Staff', 'staff:pip']].map(([k, n, i]) => (k === 'staff' && !staffUp() ? '' : `<button data-page="${k}"${k === 'menu' && Study.done(S.study) && navDot.menu && S.finlo !== 1 && !firstPlant() && !mover() ? ' class="dot"' : ''}><i data-i="${i}:34"></i>${n}</button>`)).join('')}${cafeDecorReady() && !firstPlant() ? '<button id="decorate"><i data-i="icon:sofa:34"></i>Decorate</button>' : ''}</div>` : ''}
  <div class="two"><button class="side" id="stroll" aria-label="Not yet"><i data-i="icon:close:34"></i></button><button class="go" id="open">${S.dawn?.openXp != null ? 'Resume' : 'Open'}</button></div>`);
    const choices = $('card').querySelector('.morningChoices'), extra = choices.querySelector('details');
    if (extra) extra.ontoggle = () => {
      if (!extra.isConnected) return;
      choices.scrollTop = extra.open ? extra.offsetTop - choices.offsetTop : 0;
    };
    nav();
    $('card').onclick = (e) => {
      if (e.target.closest('[data-plant]') && firstPlant()) {
        const plant = lessonPlant();
        S.saw.firstPlant = S.things[plant] = 1;
        Decor.restock(S.things);
        S.known['decor:' + plant] = 2;
        save();
        return decorate(false, { plant });
      }
      const b = e.target.closest('[data-sp]');
      if (b) {
        if (!SP[b.dataset.sp] || b.disabled) return;
        S.special = S.special === b.dataset.sp ? null : b.dataset.sp;
        Sound.play('tap');
        morningCard();
        $('card').classList.add('still');
      }
      const p = e.target.closest('[data-page]');
      if (p) return Sound.play('tap'), sheet(p.dataset.page);
      if (e.target.closest('#open')) openCafe();
      if (e.target.closest('#stroll')) stroll();
      if (e.target.closest('#decorate')) Sound.play('tap'), decorate(false); // the cafe, also when you are at home
    };
  }
  // Allow enough time for a guest to arrive. The main button, the closing
  // receipt and the door all use the same last moment to start a shift.
  function canReopen(at = clock) {
    return at <= (CLOSE - .04) * DAY_LEN;
  }
  function tonight() {
    if (phase !== 'morning') return 'Bed';
    if (S.dayIn === DAYS_PER_SEASON - 1 && S.feast !== S.total) return 'Party';
    return contestOn()?.mine ? 'Results' : 'Bed';
  }
  // Save only service facts, never live scene nodes, timers or pending payments.
  function tableSnapshot() {
    if (!run || run.shut || phase!=='open') return null;
    const tables=folk.filter(c=>['walk','order','talk','cook','eat'].includes(c.st)).map(c=>{
      const {tb,who,look,dish,lucky,st,w,t,sp,last,pay,just,visit,spotless,bill,nextUp,specialVisit}=c;
      const pan=pans.find(p=>p?.c===c);
      const plate=[...ready,...held,...carried()].find(p=>p?.c===c);
      return {tb,who,look,dish,lucky,st,w,t,sp,last,pay,just,visit,spotless,bill,nextUp,specialVisit,
        said:c.said,chat:c.chat,pan:pan&&{i:pan.i,t:pan.t,len:pan.len,turned:pan.turned,chef:pan.chef,turn:pan.turn,off:pan.off},
        plate:plate&&{late:plate.late,q:plate.q,m:plate.m,byYou:plate.byYou}};
    });
    return {day:S.total,tables,seen:run.seen,n:run.n,next:run.next,last:run.last,closing:run.closing,
      soil:soil.map(({x,z,tb,kind,k})=>({x,z,tb,kind,k}))};
  }
  function resumeTables(saved){
    const used=new Set();
    for(const o of saved.tables){
      if(!o||!Number.isInteger(o.tb)||!Room.TB[o.tb]||used.has(o.tb)||!D[o.dish]||!o.look||!kitsFor(o.dish).length)continue;
      used.add(o.tb);
      const {tb,who,look,dish,lucky,sp,last,specialVisit}=o;
      const c={tb,who,look,dish,lucky,sp:sp||4.5,last,specialVisit,id:++uid,reg:REG[who]||null,
        st:'order',w:Math.max(0,(o.w||0)-3),t:0,nextUp:!!o.nextUp};
      const b=c.b=Town.body(look,...Room.seat(tb));
      b.sit=1;b.ry=Room.face(tb);b.path=[];c.fid=.5;
      c.favourite=GuestBook.favourite(S,c);
      if(o.st==='walk'&&c.reg)greet(c);
      if(o.st==='eat'){
        Object.assign(c,{st:'eat',happy:true,chat:o.chat,said:o.said,t:Math.min(o.t||0,Service.STAY+5),pay:Math.max(0,Number(o.pay)||0),visit:o.visit,spotless:o.spotless,just:o.just,bill:o.bill});
        Town.plate(c,true);c.air=2;
      }else if(o.st==='cook'){
        const p=o.pan;
        if(p&&kitsFor(dish).includes(p.i)&&!pans[p.i]&&p.len>0){
          pans[p.i]={...p,c,dish,t:Math.min(p.t,p.len),chef:S.staff[p.chef]?p.chef:null};c.st='cook';
        }else if(o.plate&&ready.length<4){ready.push({...o.plate,dish,c});c.st='cook'}
      }
      folk.push(c);
    }
    for(const d of saved.soil||[])if(Number.isFinite(d.x)&&Number.isFinite(d.z)&&!used.has(d.tb)&&(d.tb==null||Room.TB[d.tb]))soil.push({...d,id:++uid,from:T});
    run.n=saved.n||folk.length;run.known=run.n-1;run.next=Math.max(2,saved.next||0);
    Object.assign(run.seen,saved.seen);run.plan=run.plan.filter(p=>!run.seen[p.id]);
    if(saved.last||saved.closing){run.closing=1;run.undoLeft=4}
  }
  function openCafe(resume) {
    if(phase==='open'&&run&&!run.shut)return;
    const continuing=resume?.day===S.total&&Array.isArray(resume.tables);
    if (!continuing && !canReopen()) {
      // The cutoff can pass while walking through the door.
      if (phase === 'morning') stroll();
      return toast('Closed for tonight!', 'icon:moon');
    }
    card();
    hint();
    // standing at your own front door you walk in through it
    if (walk && swings() && !Doors.busy && !inside(Town.you.x) && Doors.play('cafe', 'in', Town.you, () => (Doors.finish(), openCafe()))) return void ((dest = onArrive = null), (view.close = T + 1.6));
    Doors.finish();
    // A note about the previous shift mustn't sit over the new cooker.
    news = news.filter(([s]) => s !== RETURN_NOTE);
    if ($('toast').querySelector('span')?.textContent === RETURN_NOTE) $('toast').classList.remove('on');
    if(!continuing) cookSpecial();
    // A leftover task must still be possible on an ordinary service day.
    const goal = S.task.cafe;
    if (goal?.id === 'special' && (!plated() || S.batch[S.special] < goal.n - goal.v)) goal.id = 'serve';
    phase = 'open';
    walk = false;
    bench = null;
    dest = toBuild = null;
    Sound.play('bell');
    $('over').classList.add('tight');
    // opening again on the same day goes on counting
    const was = run?.day === S.total ? run : null;
    // The day survives a reload. Only restore counters, never replay earnings or guest actions.
    const d = S.dawn;
    if (d.openXp == null && !S.till) d.dishSales = 0;
    d.openXp ??= S.xp;
    d.openLevel ??= coveLevel();
    run = {
      coins: S.till, served: Math.max(0, S.served - d.served), perfect: d.just, hearts: d.serviceHearts || 0,
      xp: d.openXp, lv: d.openLevel, n: 0, best: 0, seen: {}, ...was,
      day: S.total, opened: T, next: 0.8, rush: 0, shut: 0, last: 0, closing: 0, wait: 0, marks: null,
    };
    pans = Array(12).fill(null);
    // The current streak belongs to this day, including after a reload.
    if (goal?.id === 'flow') goal.v = Math.min(goal.n - 1, d.streak || 0);
    showFlow(d.streak || 0);
    if (!was) Service.empty();
    run.first = Noses.open();
    held = [];
    ready = [];
    jobs = [];
    if (!was) soil = [];
    Cafe.stack(0);
    if (S.decor.some((p) => Decor.THIRSTY.includes(plantKind(p.id)))) dirty = true; // they may have dried out overnight
    world(); // whatever was bought since stands there now
    if (!continuing && GuestBook.complete(S).length) save();
    Town.toCounter();
    Joys.play(Town.you, 'open');
    // friends come more often the closer you are
    const can = REGULARS.filter((r) => (r.id === 'finlo' ? S.finlo > 0 : S.met[r.id] || open(r)) && !run.seen[r.id]).sort((a, b) => (S.finlo === 1) * ((b.id === 'finlo') - (a.id === 'finlo'))), // the new neighbour is hungry
      // whoever thinks of moving here comes to eat first, some of them more than once: one new face a day
      early = (id) => !S.here[id] && !run.seen[id] && !Gossip.ready(S.guest, id),
      newby = [...can.filter((r) => early(r.id)).map((r) => [r.id, r.lv]), ...KEEPERS.filter((k) => early(k.id) && coveLevel() >= MOVES[k.id].lv).map((k) => [k.id, MOVES[k.id].lv])].sort((a, b) => a[1] - b[1])[0]?.[0],
      isNew = can.filter((r) => (S.total === 0 && !S.met[r.id]) || (r.id === 'finlo' && S.finlo === 1)),
      owners = KEEPERS.filter((k) => S.here[k.id] && !run.seen[k.id] && Math.random() < 0.35 + 0.08 * (S.told[k.id] || 0)).slice(0, 2),
      old = can.filter((r) => S.met[r.id] && r.id !== newby && !isNew.includes(r) && Math.random() < 0.2 + 0.18 * (S.told[r.id] || 0) + (S.dayIn === DAYS_PER_SEASON - 1 ? 0.4 : 0)).sort((a, b) => (S.told[a.id] || 0) - (S.told[b.id] || 0) + Math.random() * 2 - 1);
    const L = [...isNew.slice(0, 1), ...old].slice(0, S.total === 0 ? 1 : 6).map((r) => r.id);
    const met = can.filter((r) => S.met[r.id] && r.id !== newby);
    if (!L.length && met.length) L.push(rnd(met).id);
    // everybody has an hour they like, give or take; somebody new comes early enough that you will see them
    const part = clock / (DAY_LEN * CLOSE);
    run.plan = [...new Set([...L, ...owners.map((k) => k.id)])].map((id) => ({ id, at: S.total ? Gossip.hour(id) + (Math.random() - 0.5) * 0.12 : 0 }));
    if (newby && !run.plan.some((p) => p.id === newby)) run.plan.push({ id: newby, at: S.total ? Math.max(part + 0.05, Math.min(part + 0.3, Gossip.hour(newby))) : 0.01 });
    if (S.finlo === 1 && S.here.finlo && !run.seen.finlo) {
      run.plan = [{ id: 'finlo', at: -1 }, ...run.plan.filter(p => p.id !== 'finlo')];
    }
    run.plan.sort((a, b) => a.at - b.at);
    run.known = run.n - 1; // the last guest with a name
    if(continuing) resumeTables(resume);
    staffIn();
    if (!continuing && firstLesson()) for (const id of ['cook', 'flip', 'gold', 'carry']) delete S.hints[id];
    nav();
    dawn();
    camera(1);
  }
  // out of the dark into the light
  function dawn() {
    const v = $('veil');
    v.className = 'dawn';
    void v.offsetWidth;
    v.className = '';
  }
  // moving the furniture, in the closed cafe or in your own house: decorate.js. The clock stands still (passTime knows no such phase).
  let leaveDecor = () => {};
  function decorTip(s, i) {
    toast(s, i, 1);
    $('toast').dataset.placing = 1;
  }
  // a table you have just bought: into the cafe to choose its place, and when that is done back to where you were
  function placeTable(i, then) {
    const y = Town.you,
      at = { x: y.x, y: y.y, z: y.z, ry: y.ry };
    veil(() => {
      decorate(false, {
        table: i,
        back() {
          if (!inside(at.x)) return;
          Object.assign(y, at, { path: [] });
          y.R.g.position.set(y.x, y.y, y.z);
        },
        then,
      });
      if (phase === 'decor') decorTip('Drag to move, or tap Done.', 'icon:u-table2');
    });
  }
  // the same for something for the counter: it stands in the best free place, and you may move it along or paint it
  function placeKit(id) {
    const y = Town.you,
      at = { x: y.x, y: y.y, z: y.z, ry: y.ry },
      gap = S.bar.indexOf(''),
      need = onMenu().map((d) => kitOf(d.id)),
      kind = Kitchen.BY[id].kit,
      swap = gap >= 0 ? gap : S.bar.findIndex((q) => (need.includes(kind) ? Kitchen.BY[q].kit === kind || !need.includes(Kitchen.BY[q].kit) : !need.includes(Kitchen.BY[q].kit)));
    if (swap >= 0) S.bar[swap] = id;
    const fresh = recipeOffers().find((d) => kitOf(d.id) === kind);
    veil(() => {
      decorate(false, {
        kit: id,
        back() {
          if (!inside(at.x)) return;
          Object.assign(y, at, { path: [] });
          y.R.g.position.set(y.x, y.y, y.z);
        },
        then: () => fresh && !onMenu().some((d) => kitOf(d.id) === kind) && later(0.6, () => toast(`Ready to research · ${fresh.name}`, 'food:' + fresh.id)),
      });
      if (phase === 'decor' && swap < 0) decorTip('Your counter is full. It’s in the box.', 'kit:' + id);
    });
  }
  const yours = () => [...FIXED, ...DECOR.filter((x) => S.things[x.id]), ...GuestBook.gifts.filter((x) => S.things[x.id])]; // for the cafe or the house
  function decorate(home = Nest.here(Town.you.x), o = {}) {
    if (phase === 'open') return toast('After closing!', 'icon:cup');
    if (!['morning', 'evening'].includes(phase)) return;
    const was = phase, guidedPiece = o.plant || (tableMorning() && o.table === 1 ? '@1' : '');
    save();
    closeAll();
    phase = 'decor';
    // Start with a clear view even if the player has just earned a piece.
    clearToast();
    walk = false;
    bench = null;
    joy = null;
    repaint();
    if (home) S.saw.deco = 1;
    else Town.toCounter();
    const spot = [Town.you.x, Town.you.z],
      stock = () => home ? [...HOMEWARE.filter(d => d.lv), ...DECOR] : DECOR,
      // Shared pieces stay in the other room until deliberately moved.
      // Doors, the bin, starter fittings, tables and worktop are not for sale.
      inCafe = () => home ? S.decor.filter(p => S.things[p.id] && !S.nest.put.some(q => q.id === p.id) &&
        (DECOR.includes(Decor.BY[p.id]) || GuestBook.gifts.some(d => d.id === p.id))) : [],
      onShelf = id => S.decor.filter(p => Fittings.on(p) && p.s === id);
    Decorate.open({
      room: home ? Nest : Room, toast: decorTip, icons, calm, table: o.table, kit: o.kit, guidedPiece,
      seatArt: (n) => 'seats:' + n + '.' + S.tset + '.' + S.cset,
      book: () => S,
      portrait: (look) => icon('diner',look,53),
      // The same stock, prerequisites, prices and materials as the town shop.
      catalogue: () => single(stock()).filter((d) => d.cost && !S.things[d.id] && open(d)).sort((a,b) => (S.season === 1 ? (b.id === 'tree') - (a.id === 'tree') : 0) || !!a.copyOf - !!b.copyOf || (a.cost.coins || 0) - (b.cost.coins || 0)),
      priceTag: costHtml, canPay,
      balance(cost) {
        const missing = parts(cost).filter(([k,n]) => have(k) < n).map(([k,n]) => {
          const left = n - have(k), word = k === 'coins' ? 'coins' : matName(k) || k;
          return left.toLocaleString() + ' more ' + (left === 1 ? word.replace(/s$/, '') : word);
        });
        return missing.length ? 'You need ' + missing.join(' and ') : 'You have ' + S.coins.toLocaleString() + (S.coins === 1 ? ' coin' : ' coins');
      },
      order(id) {
        const x = stock().find((d) => id === d.id);
        if (phase !== 'decor' || Decorate.home !== home || !x?.cost || !open(x) || S.things[id] || (x.of && !S.things[x.of]) || !pay(x.cost)) return false;
        if (!x.copyOf) xpPart(XP_PART.buy / 2);
        S.things[id] = 1;
        Decor.restock(S.things);
        S.known['decor:' + id] = 2;
        save();
        Decorate.refreshBox();
        return true;
      },
      inCafe, onShelf,
      bringHome(id) {
        if (!home || phase !== 'decor' || !Decorate.home || !inCafe().some(p => p.id === id)) return false;
        const packed = [id, ...onShelf(id).map(p => p.id)];
        S.decor = S.decor.filter(p => !packed.includes(p.id));
        for (const key of packed) S.known['decor:' + key] = 2;
        // Save to the box first. A full room or an interrupted placement
        // cannot lose a piece. The café is rebuilt on leaving this editor.
        save();
        Decorate.refreshBox();
        return true;
      },
      // the things on the counter (not at home)
      bar: home ? null : {
        get list() { return S.bar; },
        get tint() { return S.tint; },
        spare: () => UPGRADES.filter((u) => u.kit && S.own[u.id] && !S.bar.includes(u.id)),
        needed: (id) => onMenu().some((d) => kitOf(d.id) === Kitchen.BY[id].kit) && S.bar.filter((q) => q && Kitchen.BY[q].kit === Kitchen.BY[id].kit).length < 2,
        word: (id) => KIT_NAMES[Kitchen.BY[id].kit],
        save,
      },
      // what is yours and does not stand in the other place
      mine: () => (home ? [...HOMEWARE.filter((x) => !x.lv || S.things[x.id]), ...yours().filter((x) => !S.decor.some((p) => p.id === x.id))] : yours().filter((x) => !S.nest.put.some((p) => p.id === x.id))),
      more: () => sheet(home ? 'nestlook' : 'finishes'),
      fresh: (id) => S.known['decor:' + id] === 2,
      met: (id) => (S.known['decor:' + id] = 1),
      keep(places, decor) {
        if (home) S.nest.put = decor;
        else (S.places = places), (S.decor = decor);
        save();
      },
      cheer: () => home || Joys.play(Town.you, 'placed') || gesture(Town.you, 'cheer', 0.6),
      done: (leaveDecor = () => {
        closeAll();
        Decorate.close();
        if ($('toast').dataset.placing) clearToast();
        phase = was;
        repaint();
        if (home) {
          nestNow();
          [Town.you.x, Town.you.z] = World.collide(...spot);
        } else {
          outdoors();
          Town.showPals(true);
          Town.spawnLoot();
          o.back?.();
        }
        $('hud').hidden = false;
        stroll();
        camera(1);
        dawn();
        save();
        if (!home) {
          const fern = o.plant && S.decor.some(p => p.id === guidedPiece);
          const added = GuestBook.complete(S), first = added.length === 1 && added[0][0] === 'first';
          if (fern) {
            const room = GuestBook.current(S);
            readLine(null, `Guests wait ${room.comfort} second${room.comfort === 1 ? '' : 's'} longer. Meals earn ${room.atmosphere}% more. Find more in Decorate → Shop.`,
              'Your first plant', first ? { decor: added[0][4] } : null);
          }
          if (added.length) {
            const key = added[0][4];
            if (!fern || !first) {
              const note = first ? 'First decoration! ' + GuestBook.reward(key) + ' is in your box.'
                : added.length === 1 ? added[0][1] + ' · ' + GuestBook.reward(key) : added.length + ' wishes filled! See your café book';
              toast(note, Decor.BY[key] ? 'decor:' + key : 'icon:book', 1);
            }
            save();
          }
        }
        leaveDecor = () => {};
        o.then?.();
      }),
    });
    $('hud').hidden = $('act').hidden = true;
    nav();
    if (home) nestNow();
    else world();
    camera(1);
    dawn();
    if (o.plant) {
      Decorate.take(guidedPiece);
      const placed = S.decor.some(p => p.id === guidedPiece);
      decorTip(placed ? 'Drag the fern to move it. Tap Done to keep it.' : 'Your fern’s in Owned. Clear a spot, then tap the fern.', 'decor:fern');
    } else if (!S.hints.decor && o.table == null && !o.kit) decorTip('Drag to move', 'icon:sofa');
    S.hints.decor = 1;
  }
  // back in the street in front of the door
  function outdoors() {
    const y = Town.you;
    Room.clear();
    hands(y, (held = []));
    pans = [];
    ready = [];
    stopPlaying();
    jobs = [];
    if (!y || !Room.here(y.x)) return;
    [y.x, y.z] = World.collide(1.4, 1.9);
    y.y = World.y(y.x, y.z);
    y.ry = 0.2;
    y.path = [];
  }
  const pickDish = () => {
    // most of them fancy something that can be made right away
    // no more of the seasonal special than there are plates of it
    const sold = plated() && folk.filter((c) => c.dish === S.special && ['walk', 'look', 'talk', 'order', 'cook'].includes(c.st)).length >= S.batch[S.special],
      all = sold ? onMenu() : onToday(),
      idle = all.filter((d) => folk.filter((c) => ['walk', 'look', 'order', 'cook'].includes(c.st) && kitOf(c.dish) === kitOf(d.id)).length < kitsFor(d.id).length),
      o = idle.length && Math.random() < 0.7 ? idle : all;
    const w = o.map((d, i) => (1 + i * 0.5) * (d.id === S.special ? 3 : 1) * (d.season === S.season ? 1.5 : 1));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < o.length; i++) if ((r -= w[i]) <= 0) return o[i].id;
    return o[0].id;
  };
  function spawn(last) {
    const free = [];
    for (let i = 0; i < Room.TB.length; i++) if (!folk.some((c) => c.tb === i) && !soil.some((d) => d.tb === i)) free.push(i); // nobody sits down at a dirty table
    if (!free.length) return false;
    // nobody sits down in the rain, unless there is nothing else
    const dry = ['rain', 'snow'].includes(weather()) ? free.filter((i) => !Room.outside(Room.TB[i][1])) : free,
      i = run.n++,
      // the friend of somebody who came in a moment ago takes the table beside them, until two tables have been pushed together today (together.js)
      host = S.total > 1 && (run.paired || 0) < 3 && !last && !Together.done(S.total) && folk.find((c) => c.who && !Shove.BIG.includes(c.who) && ['walk', 'look', 'talk', 'order', 'cook'].includes(c.st) && Together.beside(c.tb, free).length),
      pals = host ? run.plan.filter((p) => !run.seen[p.id] && (!Shove.BIG.includes(p.id) || Together.rivals(p.id, host.who))) : [],
      mate = pals.find((p) => Together.rivals(p.id, host.who)) || pals[0],
      tb = mate ? rnd(Together.beside(host.tb, free)) : rnd(dry.length ? dry : free);
    if (mate) run.paired = (run.paired || 0) + 1;
    const due = mate || run.plan.find((p) => !run.seen[p.id] && (last || (clock / (DAY_LEN * CLOSE) >= p.at && i - run.known > 1))), // a friend nobody saw today comes by lamplight
      reg = (due && REG[due.id]) || null,
      who = due?.id;
    if (due) (run.seen[who] = 1), (run.known = i);
    const waiting = run.first?.length,
      lucky = !due && S.total > 0 && Math.random() < 0.035 + bonus('lucky'),
      dish = pickDish();
    const c = {
        id: ++uid,
        tb,
        reg,
        who, // a friend or a neighbour with a name: guests.js knows their words
        look: who || (lucky ? LUCKY : run.first?.shift() || rnd(LOOKS)), // whoever had their nose against the window comes in first
        lucky,
        st: 'walk',
        dish,
        t: 0,
        w: 0,
        sp: 4.2 + Math.random() * 0.8, // with the moments at the door and by the chair a visit lasts as long as it ever did
        last,
      };
    // A guest from the book takes a normal place in the queue. Always
    // honour named visits, window shoppers, pairs and the last order.
    if (!who && !lucky && !last && i > 0 && !waiting) {
      c.specialVisit = GuestBook.invite(S);
      if (c.specialVisit) c.look = GuestBook.themes[c.specialVisit].look;
    }
    if (GuestBook.current(S).pieces.length) {
      if (!mate && !host && (c.specialVisit || i % 3 !== 0)) c.tb = GuestBook.seating(S, dry.length ? dry : free, c);
      c.favourite = GuestBook.favourite(S,c);
    }
    c.b = Town.body(c.look, ...Room.leave(Math.random() < 0.5));
    c.b.path = Room.comeIn(c.tb);
    c.gate = c.b.path.length;
    if (mate) (c.pal = host), (host.pal = c), (host.held = 0);
    folk.push(c);
    return true;
  }
  const makes = (i) => Kitchen.BY[S.bar[i]] || {},
    // an idle one for this dish, the quickest first
    freeRing = (dish, ok = () => true) => kitsFor(dish).filter((i) => !pans[i] && ok(i)).sort((a, b) => (makes(a).quick || 1) - (makes(b).quick || 1))[0] ?? -1,
    // are all of its kind at work, or about to be?
    allBusy = (dish) => {
      const L = kitsFor(dish);
      return L.filter((i) => pans[i]).length + jobs.filter((j) => j.k === 'cook' && kitOf(j.o.dish) === kitOf(dish)).length >= L.length;
    },
    hands3 = () => S.tool.tray || 1, // how many plates you can carry
    windowLen = (i) => (S.total === 0 ? 4 : 2.3) + bonus('easy') * 2 + (makes(i).gold || 0), // seconds that food stays golden
    BROWN = 3, // and then before it burns
    burnAfter = (i) => windowLen(i) + BROWN * (S.total === 0 ? 3 : 1);
  // Wait for the player's very first taps. The room stays animated and
  // closing the cafe always releases the lesson, even with a dish on.
  const firstLesson = () => phase === 'open' && !S.total && !S.served && !S.hints.all &&
    !Town.crew.length && !run.last && !run.closing && !run.shut && clock < DAY_LEN * CLOSE;
  // Give the first days a longer blue tap. Only the second half of
  // the cue slows down, so a quick tap still cooks at full speed.
  const BLUE_SECONDS = [3.5, 3, 2.5, 2];
  function blueStep(p, dt) {
    const target = BLUE_SECONDS[S.total], half = .22 * p.len;
    if (!target || target <= 2 * half) return dt;
    // Split a frame that crosses the midpoint. Treating all of it as
    // full-speed could steal several frames from a quick dish.
    const full = clamp(.64 * p.len - p.t, 0, dt);
    return full + (dt - full) * half / (target - half);
  }
  // raw → cue (turn it now!) → raw → gold → brown → burnt
  function panState(p) {
    const k = p.t / p.len;
    if (k < 1) return !p.turned && k > 0.42 && k < 0.86 ? 'cue' : 'raw';
    const w = p.t - p.len;
    return w < windowLen(p.i) ? 'gold' : w < burnAfter(p.i) ? 'brown' : 'burnt';
  }
  function startPan(c, i, chef) {
    pans[i] = { c, i, dish: c.dish, t: 0, len: Math.max(3, D[c.dish].cook * 1.5) * (makes(i).quick || 1) * (run.rush > 0 ? 0.6 : 1), chef };
    if (chef) {
      // how well this one will go
      const sk = S.staff[chef];
      pans[i].turn = Math.random() < 0.35 + sk * 0.13 ? 0.5 + Math.random() * 0.2 : 9;
      pans[i].off = Math.random() < 0.2 - sk * 0.04 ? 99 : Math.random() < 0.5 + sk * 0.1 ? 0.3 : 3;
    }
    c.st = 'cook';
    c.t = 0;
    c.b.act = null;
    Sound.play('cook');
  }
  function turn(p) {
    p.turned = 1;
    p.flip = 0;
    Sound.play('flip');
  }
  // burnt: a round black puff, and something silly to say about it
  const OOPS = ['Extra crunchy! Let’s try that one again.', 'That’s not lunch. That’s a campfire.', 'Even the gulls said no, thank you.', 'You have invented coal!', 'The smoke just spelled OOPS.', 'Don’t worry. Uncle Zak burned the first ten.', 'A dragon would have loved that one.'],
    sooty = (i) => {
      const [x, z] = Room.RING(i);
      Service.soot(Room.OX + x, 1.35, z);
    };
  let oops = 0,
    lentT = 0; // how long the last cast with a borrowed rod has been over
  // off the ring: onto a plate, or into the bin
  function lift3(i, m = 1) {
    const p = pans[i],
      st = panState(p);
    pans[i] = null;
    if (st === 'burnt') {
      if (p.c.st === 'cook') p.c.st = 'order';
      Sound.play('no');
      sooty(i);
      if (!p.chef) emote(Town.you, 'sweat', 1.6), toast(OOPS[oops++ % OOPS.length], 'icon:emo-sweat', 1);
      return null;
    }
    const q = (p.turned ? 1 : 0) + (st === 'gold' ? 1 : 0);
    if (!Cooking.cold(p.dish)) Curls.rise(p.dish, Room.OX + Room.RING(i)[0], Room.BENCH.top + 1.05, Room.RING(i)[1] + 0.1);
    if (q === 2) {
      const [x, z] = Room.RING(i);
      Service.pop(Room.OX + x, 1.6, z, ['#ffe27a', '#fffaf0', '#ffc23d'], 7);
    }
    Sound.play(q === 2 ? 'star' : 'tap');
    const appliance = S.bar[i];
    if (appliance) (S.usedKits ||= {})[appliance] = true;
    return { dish: p.dish, c: p.c, q, m, late: st === 'brown' };
  }
  // is there a plate in these hands that this guest wants?
  const fits = (c, L = held) => ['cook', 'order'].includes(c.st) && L.some((p) => p.dish === c.dish),
    clean = () => clamp(1 - soil.length * 0.11, 0, 1);
  // what somebody carries, one or two plates in front and a third on top
  function hands(b, L) {
    if (!b?.R?.inner) return;
    for (const f of b.trays || []) f.removeFromParent();
    b.dishes = L.map((p) => p.dish);
    b.trays = L.map((p, i) => {
      const f = food3(p.dish),
        two = L.length > 1;
      f.position.set(two && i < 2 ? (i ? 0.27 : -0.27) : 0, 0.8 + (i > 1 ? 0.34 : 0), 0.54);
      f.scale.setScalar(two ? 0.92 : 1.1);
      b.R.inner.add(f);
      return f;
    });
  }
  let trailT = 0; // steam behind whatever is carried
  const tray3 = new THREE.Vector3();
  // The first day teaches where a payment comes from. Once there is a crowd,
  // a single receipt below the balance leaves faces and orders unobscured.
  const receipt = document.createElement('span');
  receipt.id = 'receipt';
  receipt.hidden = true;
  $('purse').append(receipt);
  let lastLate = -100, receiptTimer, receiptMeals = 0, receiptTips = 0, lastPaid = -10;
  function leftCoins(b, n, tip, lucky, just, late) {
    if (late && (T < lastLate || T - lastLate > 45)) {
      lastLate = T;
      toast('A little late. Lift it on gold to earn more.', 'icon:tray', 1);
    }
    if (phase === 'open' && S.total > 0) {
      if (T - lastPaid > 0.9 || T < lastPaid || receipt.hidden) receiptMeals = receiptTips = 0;
      lastPaid = T;
      receiptMeals += n;
      receiptTips += tip;
      receipt.hidden = false;
      receipt.className = 'paid' + (lucky ? ' lucky' : '');
      receipt.innerHTML = '<b>+' + num(receiptMeals) + '</b>' + (receiptTips ? '<small>+' + num(receiptTips) + ' tip</small>' : '');
      receipt.title = (just ? 'Just right! ' : '') + num(receiptMeals) + ' coins' + (receiptTips ? ' and ' + num(receiptTips) + ' in tips' : '');
      clearTimeout(receiptTimer);
      receiptTimer = setTimeout(() => { receipt.hidden = true; }, 2650);
      return;
    }
    const e = document.createElement('span');
    e.innerHTML = `<i data-i="icon:coin:30"></i><b>${num(n)}</b>${just ? '<u>Just right!</u>' : ''}${tip ? `<em><i data-i="icon:heart:20"></i>+${num(tip)} tip</em>` : ''}`;
    icons(e);
    Bubbles.add('paid', b, 3.6, 'paid' + (lucky ? ' lucky' : ''), e);
  }
  // one plate of a seasonal special less; after the last one the best of the menu is the special again
  function lastPlate(id) {
    S.batch[id] = (S.batch[id] || 0) - 1;
    if (S.batch[id] > 0) return;
    delete S.batch[id];
    toast(`${D[id].name}: sold out!`, 'food:' + id);
    if (S.special === id) (S.special = null), board();
  }
  function serve(c, L, staff) {
    const i = L.findIndex((p) => p.dish === c.dish);
    if (i < 0) return false;
    const [plate] = L.splice(i, 1);
    // it was cooked for somebody else who wants the same: they swap places
    if (plate.c !== c) {
      const mine = [...held, ...ready, ...carried(), ...pans].find((p) => p && p.c === c);
      if (mine) mine.c = plate.c;
      else if (plate.c.st === 'cook') plate.c.st = 'order';
    }
    const perfect = plate.q === 2,
      quick = c.w < 17 ? 1 : c.w < 34 ? 0.6 : 0.15;
    // Keep a little of the price bonus after a miss. The consecutive
    // cooking goal and the five lights use the true streak below.
    if (plate.byYou) flow = perfect ? Math.min(15, flow + 1) : flow >> 1;
    // Keep one itemised example, with the price as it was before mastery
    // increased. Round cumulative amounts so that every line adds up.
    const menuPrice = dishBase(c.dish), base = Math.floor(menuPrice),
      today = withOffers(c.dish, menuPrice),
      food = plateValue(today, plate.q, plate.m),
      p = Math.max(1, Math.round(food * (1 + 0.03 * flow) * (c.lucky ? 5 : 1)));
    c.bill = {
      id: c.dish, base, popular: popular(D[c.dish]), special: S.special === c.dish,
      today: Math.round(today), listed: Math.round(plateValue(today, 0)), food: Math.round(food), late: plate.late, q: plate.q, chef: plate.m > 1, lucky: !!c.lucky,
    };
    const day = S.dawn;
    // Old saves in the middle of a shift don't identify the cook. Leave
    // the breakdown blank until the first complete day we can measure.
    if (day.n === (day.lost || 0)) day.byHand = day.cooked = day.mine = 0;
    if (!staff && Number.isInteger(day.byHand)) {
      day.byHand++;
      S.bestHand = Math.max(S.bestHand || 0, day.byHand);
    }
    if (plate.byYou && Number.isInteger(day.cooked)) {
      day.cooked++;
      if (perfect) day.mine++;
    }
    c.st = 'eat';
    c.t = 0;
    c.happy = true;
    c.just = perfect; // cooked golden: it shows with the coins
    c.pay = p; // left on the table when they go
    // how the visit was, from 0 to 1: the wait, how clean it is, the plate, and whether they got what they fancied
    const service = 0.5 * quick + 0.2 * [0, 0.6, 1][plate.q] - (c.right === false ? 0.15 : 0) - (c.sorry ? 0.15 : 0);
    c.visit = clamp(service + 0.3 * (filthy() ? 0 : clean()), 0, 1);
    c.spotless = clamp(service + 0.3, 0, 1);
    S.served++;
    run.served++;
    if (!S.total && S.served === 1) nav();
    S.dawn.n++;
    S.dawn.glad += c.visit;
    // Small optional bonuses count only dishes actually served today.
    const tasted = day.tasted ||= [];
    if (!tasted.includes(c.dish)) tasted.push(c.dish);
    const varied = tasted.length >= 3 ? Math.max(1, Math.round(base*.06)) : 0;
    const personal = S.staff && Town.crew.length && (!staff || plate.byYou) ? Math.max(1,Math.round(base*.08)) : 0;
    if (varied || personal) {
      day.variety = (day.variety||0)+varied;
      day.personal = (day.personal||0)+personal;
      earn(varied+personal);
    }
    if (perfect) S.dawn.just++;
    if (plate.byYou) {
      S.dawn.streak = perfect ? (S.dawn.streak || 0) + 1 : 0;
      S.bestStreak = Math.max(S.bestStreak || 0, S.dawn.streak);
    }
    served(c.dish);
    addXp(XP.serve + (perfect ? XP.perfect : 0));
    bump('serve');
    if (c.dish === S.special) bump('special');
    if (SP[c.dish]) lastPlate(c.dish);
    const [x, y] = spot(c);
    c.gold = perfect;
    c.staff = staff;
    Town.plate(c, staff);
    if (perfect) {
      run.perfect++;
      Pets.cheer();
      if (plate.byYou) {
        S.perfect++;
        bump('perfect');
        const row = S.dawn.streak;
        bump('flow', row);
        run.best = Math.max(run.best, row);
        Service.chime(row);
        if (S.total && row % 5 === 0) rush();
      } else Sound.play('perfect', 1);
      if (S.perfect % 8 === 0 && plate.byYou) heart(1, x, y);
    } else {
      if (plate.byYou) bump('flow', 0);
      Sound.play('serve');
    }
    if (c.reg && c.sad) blame(c, 1); // the food was good, the wait was not
    else if (c.reg) {
      Journal.served(S, c);
      let n = (c.right ? 2 : 1) + (perfect ? 1 : 0) + (c.right && (c.dish === c.reg.fav || c.dish === c.second) ? 1 : 0);
      S.pts[c.reg.id] = (S.pts[c.reg.id] || 0) + n;
      heart(n, x, y);
    }
    showFlow(S.dawn.streak || 0);
    return true;
  }
  /* ---------- your jobs, one after the other ---------- */
  const refuse = (key) => {
    nope[key] = T + 0.45;
    Sound.play('no');
    if (key === 'p') toast('Your hands are full!', 'icon:tray', 1);
    if (key === 'jobs') toast('One thing after the other!', 'icon:tray', 1);
  };
  const nope = {};
  // The four serving positions are shared by the player and kitchen staff.
  const passFull = () => ready.length >= 4;
  function fullPass() {
    if (nope.pass > T) return;
    refuse('pass');
    toast('Counter full (4/4). Tap a guest to serve.', 'icon:tray', 1);
  }
  // j: { k: what, o: with which guest, plate or dirt, i: which ring }
  function todo(j, first, at = jobs[0]?.on ? 1 : 0) {
    if (jobs.some((q) => q.k === j.k && q.o === j.o && q.i === j.i)) return;
    if(jobs.some(q=>q.k==='music')){stopPlaying();jobs=jobs.filter(q=>q.k!=='music')}
    jobs = jobs.filter((q) => q.k !== 'read'); // whatever else you do, you leave the book
    if (jobs[0]?.k === 'go') jobs.shift();
    if (jobs.length > 5) return refuse('jobs');
    if (first) jobs.splice(at, 0, j);
    else jobs.push(j);
    jobs[0].path = 0;
    if (Town.you.goal) Town.you.goal = ''; // on the way with the bin: find the way again afterwards
    buzz(6);
  }
  const spotOf = (j) => {
    const y = Town.you;
    if (j.k === 'cook') return Room.toRing(Math.max(0, freeRing(j.o.dish)));
    if (j.k === 'ring') return Room.toRing(j.i);
    if (j.k === 'drop') return Room.toPass(Math.min(3, ready.length), y.x, y.z);
    if (j.k === 'pick') return Room.toPass(Math.max(0, ready.indexOf(j.o)), y.x, y.z);
    if (j.k === 'serve') return Room.toTable(j.o.tb, y.x, y.z);
    if (j.k === 'tuck') return Room.beside(j.o.tb);
    if (j.k === 'clean') return j.o.tb === undefined ? Room.collide(j.o.x - 0.45, j.o.z + 0.3) : Room.toTable(j.o.tb, y.x, y.z);
    if (j.k === 'lid') return [Room.OX + Study.AT[0] - 0.75, Room.CHEF]; // beside it, so that you can see it too
    if (j.k === 'read') return [Room.OX + Study.AT[0] - 0.25, Room.CHEF];
    if (j.k === 'water') return Room.collide(Room.OX + j.o.x + (j.o.x > 0 ? -0.7 : 0.7), j.o.z + 0.35);
    return Room.collide(...j.at);
  };
  // at the book, when it is quiet: a page every few seconds, each takes a little off. Any other tap and you leave it.
  let paged = 0, // seconds on this page
    asking = 0; // how many guests want something: you look up when it is one more
  function reading(y, dt) {
    const s = S.study,
      n = folk.filter((c) => ['talk', 'order'].includes(c.st)).length;
    y.ry = 0.12;
    if (y.act !== 'read') gesture(y, 'read', 1e4), (asking = n), (paged = 0), Sound.play('paper');
    if (n > asking) emote(y, 'bang', 1.2);
    asking = n;
    Study.eye = y.actT = paged += dt;
    if (paged < Study.PAGE) return;
    paged = 0.5; // on with the next: the arms stay where they are
    const k = Study.turn(s) / 1000,
      e = document.createElement('span');
    e.innerHTML = `<i data-i="icon:book:24"></i><b>\u2212${k < 60 ? Math.round(k) + ' s' : Math.round(k / 60) + ' min'}</b>`;
    icons(e);
    Bubbles.add('paid', y, 1.7, 'paid page', e);
    Sound.play('paper');
    buzz(5);
    if (Study.done(s) || s.read % 5 === 0) save();
  }
  const plantAt = (p) => [Room.OX + p.x, Room.onWall(p) ? 1.6 : 0.5, p.z];
  const WALKS = 5.2,
    ACT_BY = Object.fromEntries(Object.keys(KIT_NAMES).map((k) => [k, 'by-' + k])),
    CHORE = /^(on|by|go)-/;
  let recitalSeat;
  function stopPlaying(){
    if(!recitalSeat?.parent)return;
    recitalSeat.removeFromParent();
    Town.you.sit=0;Town.you.act=null;Sound.perform(null);
  }
  function playKeys(y,j,dt){
    if(!j.on){
      if(Math.hypot(y.x-j.at[0],y.z-j.at[1])>.45){jobs.shift();return toast('Leave a little space by the keys.','decor:piano')}
      j.on=1;j.time=0;
      const r=Music.recital(2);
      j.len=r.secs;
      if(!recitalSeat){
        const k=new Kit();k.c('#745146',[0,.21,0],.125,.4);k.c('#386872',[0,.39,0],.32,.13);k.e('#83bdb0',[0,.46,0],[.32,.085,.32]);
        recitalSeat=k.mesh();
      }
      World.scene.add(recitalSeat);recitalSeat.position.set(y.x,0,y.z);
      y.ry=j.ry;y.R.touch=2;y.sit=1;y.path=[];gesture(y,'keys',j.len);
      Sound.perform(r.notes,r.secs);
    }
    j.time+=dt;
    if(!calm&&Math.random()<dt*2)Life.puff('note',y.x,y.y+1.45,y.z,.12,.53,0,.18,1.6,'#ffce6c');
    if(!j.heard&&j.time>j.len*.45){
      j.heard=1;
      for(const c of folk.filter(c=>c.b.sit&&!c.sad&&!c.doze).slice(0,2))emote(c.b,'note',1.7);
    }
    if(j.time>j.len){stopPlaying();jobs.shift();gesture(y,'bow',.65)}
  }
  function work(dt) {
    const y = Town.you,
      j = jobs[0];
    if (run.shut) return;
    if (y.act === 'read' && j?.k !== 'read') y.act = null;
    Study.eye = null;
    if (!j) {
      if (Town.go(y, dt, WALKS)) byPan(y);
      return;
    }
    // something changed while you were on the way
    if (
      (j.k === 'cook' && (j.o.st !== 'order' || !folk.includes(j.o))) ||
      (j.k === 'ring' && !pans[j.i]) ||
      (j.k === 'drop' && !held.length) ||
      (j.k === 'pick' && !ready.includes(j.o)) ||
      (j.k === 'serve' && !(fits(j.o) && folk.includes(j.o))) ||
      (j.k === 'clean' && !soil.includes(j.o)) ||
      (j.k === 'tuck' && !Naps.cold(j.o)) ||
      (j.k === 'water' && !dryness(j.o.id)) ||
      (j.k === 'lid' && !S.study) ||
      (j.k === 'read' && !Study.readable(S.study)) ||
      (j.k === 'bin' && !S.bin && bagBy !== y)
    ) {
      jobs.shift();
      y.act = null;
      return;
    }
    if (!j.path && j.k !== 'bin') {
      j.path = 1;
      const [x, z] = spotOf(j);
      y.path = Math.hypot(x - y.x, z - y.z) < 0.25 ? [] : Room.path(y.x, y.z, x, z);
    }
    if (y.path.length && y.act && CHORE.test(y.act)) y.act = null; // feet first
    if (j.k !== 'bin' && !Town.go(y, dt, WALKS)) return;
    if (j.k === 'bin') return void (takeOut(y, dt, WALKS) && jobs.shift());
    if(j.k==='music')return playKeys(y,j,dt);
    if (j.k === 'read') return reading(y, dt);
    if (j.k === 'clean') {
      if (binFull()) return jobs.shift(), binStuck();
      j.on = 1;
      y.ry = Math.atan2(j.o.x - y.x, j.o.z - y.z);
      if (y.act !== 'scrub') gesture(y, 'scrub', 30);
      scrub(j.o, dt * 0.4);
      if (!soil.includes(j.o)) {
        y.act = null;
        jobs.shift();
      }
      return;
    }
    if (j.k === 'water') {
      if (!j.on) {
        j.on = 1;
        j.t = 0;
        y.ry = Math.atan2(Room.OX + j.o.x - y.x, j.o.z - y.z);
        gesture(y, 'pour', 1.8);
        emote(y, 'icon:can', 1.4);
        Sound.play('splash');
      }
      j.t += dt;
      const g = dryness(j.o.id),
        [gx, gy, gz] = plantAt(j.o);
      if (Math.random() < dt * 16) Life.puff('drop', gx + Math.random() * 0.3 - 0.15, gy + 0.7, gz + Math.random() * 0.2, 0, 0.2, 0, 0.06, 0.5, '#bfeeff', 5);
      if (j.t < 1.5) return;
      jobs.shift();
      S.wet[plantKind(j.o.id)] = S.total - (g === 3 ? 2 : 0); // thirsty at three days old, so a wilted pot asks again tomorrow
      const pots = samePots(j.o);
      for (const p of pots) {
        const [x, y, z] = plantAt(p);
        for (let i = 0; i < 8 / pots.length; i++) Life.puff('spark', x + Math.random() - 0.5, y + 0.3 + Math.random() * 0.6, z + 0.2, 0, 0.6, 0, 0.18, 1, '#e8ffb0', 0, 1);
      }
      Sound.play('find');
      addXp(XP.heart);
      dirty = true;
      world();
      save();
      return;
    }
    if (j.k === 'drop' && passFull()) {
      // A runner can still collect a plate. Never trap a manual drop in the queue.
      if (j.wait && jobs.length === 1) return;
      jobs.shift();
      return fullPass();
    }
    jobs.shift();
    if (j.k === 'go') return;
    if (j.k === 'lid') return liftLid();
    if (j.k === 'tuck') return tuckIn(j.o);
    if (['cook', 'ring'].includes(j.k)) y.ry = Math.PI;
    if (j.k === 'cook') {
      const i = freeRing(j.o.dish);
      if (i < 0) return refuse('c' + j.o.id);
      if (Math.abs(Room.toRing(i)[0] - y.x) > 1.25) return void jobs.unshift({ ...j, path: 0 }); // another one is free by now: go there
      startPan(j.o, i);
      gesture(y, held.length ? 'hip' : 'on-' + kitOf(j.o.dish), held.length ? 0.45 : 0.8);
    } else if (j.k === 'ring') atRing(j.i);
    else if (j.k === 'drop') putDown(y, held);
    else if (j.k === 'pick') {
      // Recheck on arrival. Only a specific delivery can exchange two full loads.
      if (j.deliver && (!folk.includes(j.deliver) || !fits(j.deliver, [j.o]))) return;
      if (!j.deliver && passFull() && held.length >= hands3()) return fullPass();
      // hands full: the two change places
      if (held.length >= hands3()) ready[ready.indexOf(j.o)] = held.shift();
      else ready.splice(ready.indexOf(j.o), 1);
      held.push(j.o);
      hands(y, held);
      // Picking up for a table is one request. It still includes delivery if
      // the queue only had one space when the player tapped.
      if (j.deliver && !jobs.some(q => q.k === 'serve' && q.o === j.deliver))
        jobs.unshift({ k: 'serve', o: j.deliver });
      Sound.play('tap');
    } else if (j.k === 'serve') {
      serve(j.o, held);
      hands(y, held);
    }
  }
  // nothing else to do: you keep what you just put on company (chores.js), until it wants you or you walk off
  function byPan(y) {
    const i = held.length ? -1 : pans.findIndex((p, i) => p && !p.chef && Math.abs(Room.toRing(i)[0] - y.x) < 0.2 && Math.abs(Room.toRing(i)[1] - y.z) < 0.2),
      on = i < 0 ? '' : ACT_BY[kitOf(pans[i].dish)];
    if (y.act?.startsWith('by-')) y.act === on ? (y.actLen = y.actT + 0.5) : (y.act = null);
    else if (on && !y.act) (y.ry = Math.PI), gesture(y, on, 0.5);
  }
  // you stand at a ring: turn it, take it, or throw it away
  function atRing(i) {
    const p = pans[i],
      st = panState(p),
      y = Town.you;
    if (st === 'cue') {
      turn(p);
      gesture(y, held.length ? 'hip' : 'go-' + kitOf(p.dish), held.length ? 0.45 : 1);
    } else if (st === 'raw') refuse('r' + i);
    else {
      if (st !== 'burnt' && held.length >= hands3()) {
        // hands full: first put that down, then come back for this one
        if (passFull()) return fullPass();
        // (a drop that waits further back would come too late: it moves to the front)
        jobs = jobs.filter((j) => j.k !== 'drop');
        jobs.unshift({ k: 'drop' }, { k: 'ring', i });
        return;
      }
      const plate = lift3(i);
      if (!plate) return gesture(y, 'look', 0.7);
      // The cook earns their cooking goals even if a runner takes it
      // from the serving counter. A hand-off never changes the cook.
      plate.byYou = true;
      held.push(plate);
      hands(y, held);
      plate.q === 2 ? gesture(y, 'star-' + kitOf(p.dish), 1.4) : gesture(y, 'off-' + kitOf(p.dish), 0.8);
      // somebody else carries it to the table: you only take it as far as the slate
      if (Town.has('run') && !fetching(plate)) todo({ k: 'drop', wait: true }, held.length >= hands3());
    }
  }
  const fetching = (p) => jobs.some((j) => j.k === 'serve' && j.o.dish === p.dish);
  // what is in these hands goes on the slate, as much as there is room for
  function putDown(b, L) {
    b.ry = b.z > Room.COUNTER.z ? Math.PI : 0;
    if (passFull()) return false;
    while (L.length && ready.length < 4) ready.push(L.shift());
    hands(b, L);
    if (b === Town.you && passFull()) toast(L.length ? 'Counter full (4/4). Still carrying ' + L.length + '.' : 'Counter full (4/4)', 'icon:tray', 1);
    gesture(b, 'pick', 0.4);
    Sound.play('clink');
    return true;
  }
  /* ---------- the bin: everything you wipe up goes in, and a full one has to be carried out ---------- */
  const BIN_FULL = 12,
    binFull = () => S.bin >= BIN_FULL && S.total > 2; // the first days have enough in them
  let bagBy = null; // who carries the bag
  function binStuck() {
    refuse('bin');
    if (T > (binStuck.t || 0)) (binStuck.t = T + 3), toast('The bin is full!', 'icon:bin');
  }
  // One step of taking it out: to the bin, a tug, out of the door. True once it is done.
  function takeOut(b, dt, sp) {
    if (bagBy && bagBy !== b) return true;
    if (bagBy !== b) {
      if (S.bin < 1) return true;
      const [x, z] = Room.BIN(),
        spot = Room.binApproach();
      if (!sendTo(b, 'bin', ...spot, dt, sp)) return false;
      b.ry = Math.atan2(x - b.x, z - b.z);
      if (!b.tug) gesture(b, 'scrub', 0.7), Room.binned();
      if ((b.tug = (b.tug || 0) + dt) < 0.7) return false;
      b.tug = 0;
      b.act = null;
      bagBy = b;
      S.bin = 0;
      b.goal = '';
      Sound.play('oom');
      return false;
    }
    if (!sendTo(b, 'out', Room.OX - 1.2, Room.d + 1.5, dt, sp * 0.85)) return false;
    bagBy = null;
    b.goal = '';
    for (let i = 0; i < 7; i++) Life.puff('flake', b.x + Math.random() - 0.5, 0.3 + Math.random() * 0.5, b.z + 0.4, 0, 0.5, 0.3, 0.12, 0.7, '#e8dcc8', 0);
    Sound.play('thud');
    addXp(XP.heart);
    return true;
  }
  function scrub(d, k) {
    if (binFull()) return;
    const was = d.k;
    d.k += k;
    if (((was * 4) | 0) !== ((d.k * 4) | 0)) Service.pop(d.x, (d.tb === undefined ? 0.1 : 0.9) + 0.1, d.z, ['#ffffff', '#d6f1f4', '#bfe8ee'], 5, 0, 0.6);
    if (d.k < 1) return;
    // A single wipe picks up nearby dropped food on the same side of the door.
    soil = soil.filter(q => {
      if (q === d) return false;
      if (d.tb === undefined || q.tb !== undefined || q.kind === 1 || Room.outside(q.z) !== Room.outside(d.z) || Math.hypot(q.x - d.x,q.z - d.z) > 1.85) return true;
      Service.pop(q.x, .2, q.z, ['#ffffff','#bfe8ee'], 5);
      return false;
    });
    Service.pop(d.x, d.tb === undefined ? 0.3 : 1.1, d.z, ['#ffffff', '#ffe27a', '#bfe8ee'], 8);
    Sound.play('clean');
    S.scrubbed = (S.scrubbed || 0) + 1;
    S.bin = S.total > 2 ? S.bin + 1 : Math.min(S.bin + 1, 8);
    Room.binned();
    addXp(1);
  }
  // a busier cafe is a messier one
  const messy = () => (S.total ? Math.min(0.32, seatsNow() * 0.014 + coveLevel() * 0.003) : 0);
  function spill(x, z, mud = false) {
    if (soil.length > 8 + seatsNow()) return;
    // beside the last one, not on it: each has a sponge of its own to tap
    const by = (d) => d.tb === undefined && Math.hypot(d.x - x, d.z - z) < 1.1;
    const X = x,
      Z = z;
    for (let i = 0; i < 12 && (!i || soil.some(by)); i++) [x, z] = Room.collide(i ? X + (Math.random() - 0.5) * (2 + i) : x, i ? Math.min(Room.d - 0.4, Z - Math.random() * (0.6 + i * 0.4)) : z); // further off, the fuller it is there
    // Walking routes extend past the doorway. Only serving areas can need cleaning.
    if (!Room.servesAt(x, z, 0.5)) return;
    soil.push({ id: ++uid, x, z, k: 0, kind: mud ? 1 : rnd([0,2,3]) });
  }
  // five perfect plates in a row: petals, everybody happy, and a quicker stove for a moment
  function rush() {
    run.rush = 6;
    Service.shower(S.season);
    for (const c of folk) if (c.b.sit && c.st !== 'eat') emote(c.b, rnd(['note', 'heart', 'star']), 1.6);
    gesture(Town.you, 'cheer', 1.4);
    for (const b of Town.crew) gesture(b, 'cheer', 1.4);
    buzz(20);
  }
  // the plate touches the table
  function landed(c, x, y, z) {
    if (!c.b.sit) return;
    Sound.play('clink', !!c.gold);
    Service.land(c, x, y, z);
    if (!c.staff) buzz(10);
    if (c.gold) Sound.voice?.(c.b.look, 'happy');
    if (!c.gold) return;
    Service.pop(x, y + 0.25, z, ['#ffe27a', '#fffaf0', '#ffc23d'], 9);
    emote(c.b, c.lucky ? 'star' : 'note', 1.1);
    buzz(12);
  }
  // Tips: for a good visit, and for how much they like you. Shared equally between you and whoever works with you.
  const FAIR = 1.35, // a guest served is worth more than a coin found; speed and a clean floor are thanked with the tip, not on the bill
    likes = (c) => clamp(c.reg ? 0.3 + (S.told[c.reg.id] || 0) * 0.175 : c.who ? 0.2 + (S.guest.visits[c.who] || 0) * 0.1 : 0.2 + coveLevel() * 0.01, 0, 1),
    tipOf = (c, score = c.visit) => (score < 0.3 ? 0 : Math.round(c.pay * 0.34 * score * (0.4 + 0.6 * likes(c) + (c.chat ? 0.15 : 0)) + 0.3)),
    tipsToday = () => (S.dawn.tips ||= { all: 0, you: 0, by: {} });
  function share(n) {
    // coin by coin, round the table, so that everybody has the same to the coin at most
    // with more than three helpers you keep a quarter, and they share the rest
    const L = Town.crew.map((b) => b.id),
      t = tipsToday();
    let you = 0;
    for (let i = 0; i < n; i++) {
      t.turn = ((t.turn || 0) + 1) % 840;
      if (t.turn % Math.min(4, L.length + 1) === 0) you++;
      else {
        const id = L[(t.next = ((t.next ?? -1) + 1) % L.length)];
        t.by[id] = (t.by[id] || 0) + 1;
      }
    }
    t.all += n;
    t.you += you;
    return you;
  }
  function settle(c) {
    // the coins they leave hop along to the jar on the counter
    const p = c.pay;
    if (!p) return;
    const extra = GuestBook.bonus(c), tip = tipOf(c) + extra;
    if (extra) {
      S.dawn.decorTips = (S.dawn.decorTips || 0) + extra;
      S.dawn.admirers = (S.dawn.admirers || 0) + 1;
    }
    const missed = tipOf(c, c.spotless) + extra - tip;
    if (missed > 0) S.dawn.mess = (S.dawn.mess || 0) + missed;
    c.pay = 0;
    run.tips = (run.tips || 0) + tip;
    const mine = tip ? share(tip) : 0;
    if (c.bill) S.dawn.lastBill = { ...c.bill, price: p, tip, mine };
    if (Number.isFinite(S.dawn.dishSales)) S.dawn.dishSales += p;
    earn(p + mine);
    leftCoins(c.b, p, tip, c.lucky, c.just, c.bill?.late);
    if (!c.at) return;
    Service.pay(...c.at, c.lucky ? 9 : c.gold ? 5 : 3, Service.tink);
  }
  function heart(n, x, y) {
    S.hearts += n;
    run.hearts += n;
    S.dawn.serviceHearts = run.hearts;
    addXp(n * XP.heart);
    float(x + 30, y + 6, '♥ ' + n, '#ff9fb0', 20);
    burst(x, y, '#ff8fa3', 6);
    hud();
    setTimeout(() => Sound.play('heart'), 160);
  }
  const spot = (c) => World.project(c.b.x, c.b.y + 2.1, c.b.z),
    clearFolk = () => {
      TableTalk.clear();
      Naps.clear();
      receipt.hidden = true;
      hush = 0;
      if (folk.some((c) => c.playing && !c.bowed)) Sound.perform(null); // nobody is at the piano any more
      for (const c of folk) Town.drop(c);
      folk = [];
    };
  const float = (x, y, s, c, z) => floats.push({ x, y, s, c, z, t: 0 });
  const burst = (x, y, c, n) => {
    if (!calm)
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU,
          v = 30 + Math.random() * 70;
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, c, t: 0, r: 2 + Math.random() * 2 });
      }
  };

  // everybody on their feet in the cafe
  const about = () => [Town.you, ...Town.crew, ...folk.map((c) => c.b), ...Pets.all.map(({ x, z }) => ({ x, z }))];
  // with big tables there are more chairs than the kitchen can feed: nobody comes in to wait for nothing
  // Pace arrivals by unresolved meals. Empty chairs needn't all fill at once.
  const longLine = () => folk.filter(c => ['walk','look','talk','order','cook'].includes(c.st)).length >= (S.total < 3 ? 3 : onShift('cook').length && onShift('run').length ? 5 : 4);
  function arrivalRate() {
    const n = seatsNow();
    return 1 + Math.min(3, n) + .22 * Math.min(4, Math.max(0, n - 3)) + .045 * Math.max(0, n - 7);
  }
  function step(dt) {
    if (phase !== 'open' || Eclipse.on) return;
    if (run.shut) return shutting(dt);
    Naps.advance(dt, folk);
    const f = clock / (DAY_LEN * CLOSE),
      last = f >= 1 || !!run.last || !!run.closing;
    const teaching = firstLesson();
    run.next -= dt;
    run.rush -= dt;
    // Let the normal sponge lesson go first. No reminders for an occupied cafe or a brief wait.
    if (!S.dawn.tableHint && !last && f < 0.94 && !folk.length && Room.TB.length &&
        soil.length >= Room.TB.length && Room.TB.every((_, i) => soil.some(d => d.tb === i))) {
      run.blockedFor = (run.blockedFor || 0) + dt;
      if (run.blockedFor >= 8 && !sheetOn && !talkOn && !$('toast').classList.contains('on') &&
          !jobs.some(j => j.k === 'clean' || j.k === 'bin')) {
        if (binFull()) toast('Empty the bin to clean a table.', 'icon:bin', 1);
        else toast('Clean a table so guests can sit.', 'icon:sponge', 1);
        S.dawn.tableHint = 1;
      }
    } else run.blockedFor = 0;
    // the last guest comes when the others have gone, or at closing time
    if (!run.last && !run.closing && f > 0.94 && (f >= 1 || !folk.length) && (spawn(1) || (f >= 1 && !folk.length))) run.last = 1; // with the only table still dirty nobody can come: the evening begins all the same
    if (run.closing && (!run.undoLeft || (run.undoLeft -= dt) <= 0 || f >= 1) && !run.last) {
      run.last = 1;
      nav();
    }
    if (f > LUNCH && !run.lunch) {
      run.lunch = 1;
      Sound.play('bell');
    }
    if (!last && f < 0.94 && run.next <= 0) {
      const busy = 1 - 0.12 * UPGRADES.filter((u) => u.fast && S.own[u.id]).length - (S.dayIn === DAYS_PER_SEASON - 1 ? 0.2 : 0) - bonus('guests') - (S.gig.hum === S.total ? 0.04 * S.town.stage : 0);
      run.next = !longLine() && spawn()
        ? (14 / arrivalRate()) * busy * pace(f) * (0.7 + Math.random() * 0.6) + (S.total === 0 && run.n < 4 ? 1 : 0)
        : 0.5;
    }
    for (const c of folk) {
      c.t += dt;
      const b = c.b,
        there = c.pause > 0 ? ((c.pause -= dt), (b.mv = 0), false) : Town.go(b, dt, c.sp);
      if (c.bye && b.path.length < c.bye) {
        // beside the chair: thank you, and off
        c.bye = 0;
        c.off = 1;
        b.ry = 0;
        b.mv = 0;
        c.pause = Visits.play(b, 'bye');
      } else if (c.back && b.path.length <= c.back) {
        // the table goes back to where it was
        c.pause = Shove.back(c);
        b.mv = 0;
      } else if (c.off && !(c.pause > 0)) (c.off = 0), c.st === 'leave' && Visits.play(b, 'go');
      if (c.st === 'walk') {
        if (c.gate && b.path.length < c.gate) {
          // Show what caught their eye, with space between reactions.
          const choice = c.favourite;
          if (choice && (c.specialVisit || !run.noticed || T - run.noticed > 22)) {
            run.noticed = T;
            const at = Room.now.decor.find((o) => o.id === choice.id);
            if (at) {
              const d = Decor.BY[at.id];
              c.admired = at.id;
              const [x,y,z] = GuestBook.position(at);
              if (!calm) Service.pop(Room.OX + x, y + (Fittings.on(at) ? 0.32 : d.on === 'rug' ? 0.13 : Room.onWall(at) ? 0.1 : 0.86), z, ['#fff4b9', '#ffb29c', '#ffffff'], 6, 0, 0.48);
              if (c.specialVisit) toast(GuestBook.themes[c.specialVisit].guest + ' came to see your ' + d.name.toLowerCase() + '!', 'decor:' + at.id);
              else emote(b, 'decor:' + at.id, 1.4);
              later(1.45, () => folk.includes(c) && c.st === 'walk' && emote(b, 'heart', 0.95));
            }
          }
          // on the doorstep: a moment to look the place over
          c.gate = 0;
          if (S.total && weather() === 'rain' && Math.random() < 0.13 + messy() * 0.25) spill(b.x + (Math.random() - 0.5) * 2, Room.d - 0.6 - Math.random() * 1.3, true); // muddy feet
          b.ry = Math.PI;
          c.pause = Visits.play(b, 'door'); // each in their own way (visits.js)
          if (!c.pause && (c.reg || c.last)) (c.pause = 0.75), gesture(b, 'wave', 0.8);
        }
        if (there) {
          b.ry = Room.face(c.tb);
          b.sit = 1;
          c.st = 'order';
          c.t = 0;
          Sound.play('tap');
          if (c.reg) greet(c);
          else if(!c.who&&S.total>2&&!c.admired&&(S.remarked==null||S.total-S.remarked>=3)&&(!run.noticed||T-run.noticed>8)&&Math.random()<.24){
            const hats={pothat:'Can I water your hat?',antennae:'I nearly put honey out for you.',bakerhat:'That hat makes me want a pastry.'};
            const clothes={dungarees:'How many biscuits fit in those pockets?',beetop:'You match the bees in my garden.',nordic:'That looks like a good jumper for a sea breeze.',bakercoat:'You look ready for the morning rush.'};
            const name=String(S.name||'').replace(/[<>&]/g,'').slice(0,20);
            const options=[hats[S.hat],clothes[S.top],name&&'“'+name+'.” I like saying that.',name&&'I told my friend to meet me at '+name+'.'].filter(Boolean);
            const line=rnd(options.filter(s=>s!==S.lastRemark));
            if(line){S.remarked=S.total;S.lastRemark=line;run.noticed=T;TableTalk.aside(c,line,true)}
          }
          Service.sat(c);
          const fuss = Shove.sit(c);
          if (c.reg || c.who) {
            // first they settle in the chair, then they say hello
            const wait = Math.max(c.fid, fuss);
            c.fid = wait + 2;
            later(wait, () => b.sit && c.st !== 'eat' && !b.act && Greet.play(b, 'hi'));
          }
        }
      } else if (['order', 'talk', 'cook'].includes(c.st)) {
        if (!teaching) c.w += dt * (Look.easy && !last ? 0.65 : 1);
        if (!c.sad && !c.sorry && S.total > 0 && c.w > late() * 0.45) sulk(c);
        // a very long wait: they give up, kindly
        if (c.w > late() && (S.total > 0 || last) && (c.st !== 'cook' || (last && c.w > late() * 2)) && !Together.part(c, about(), dt)) { // after closing time nobody keeps you up for ever
          S.dawn.n++; // a guest who was not happy at all
          S.dawn.lost = (S.dawn.lost || 0) + 1;
          c.st = 'leave';
          b.sit = 0;
          if (c.who) say(b, GUESTS[c.who].gone);
          else say(b, 'I’ll try again another day.');
          if (c.reg) blame(c, 2);
          b.path = Shove.leave(c, Room.goOut(c.tb));
        }
      } else if (c.st === 'eat' && c.t > Service.STAY + (c.treat || 0) && !c.said && lastWord(c)) {
        c.said = c.t; // stays in the chair until you have read it
      } else if (c.st === 'eat' && c.t > (c.said ? c.said + 4.3 : Service.STAY + (c.treat || 0)) && !Naps.hold(c) && !Together.part(c, about(), dt)) {
        // The quay becomes the next town goal. Leave service to the current orders.
        if (c.reg?.id === 'finlo' && S.finlo === 1) S.finlo = 2;
        c.st = 'leave';
        c.t = 0;
        b.sit = 0;
        b.gaze = null;
        settle(c);
        Town.unplate(c);
        const P = piano(c);
        // what they leave behind
        const [tx, tz] = Room.TB[c.tb];
        soil.push({ id: ++uid, x: tx, z: tz, tb: c.tb, k: 0, from: T + 1.1 });
        if (S.total && Math.random() < 0.06 + messy() * 0.35) spill(tx + (Math.random() - 0.5) * 2.4, tz + 0.7 + Math.random());
        if (P) c.P = P;
        b.path = Shove.leave(c, P ? Room.toPiano(c.tb, P) : Room.goOut(c.tb));
        if (Visits.has(b, 'bye')) c.bye = b.path.length; // out from behind the table first, then the thanks
        else if (!(c.pause > 0)) (c.pause = 0.85), (b.ry = 0), gesture(b, c.gold ? 'cheer' : 'wave', 0.72);
        if (P) (c.st = 'keys'), (c.P = P);
      } else if (c.st === 'keys') recite(c, there);
      else if (c.st === 'leave' && there) c.gone = 1;
    }
    for (const c of folk) if (c.gone) Town.drop(c);
    folk = folk.filter((c) => !c.gone);
    for (const p of pans)
      if (p) {
        const was = panState(p);
        // Give hand-played dishes a wider tap window. No extra wait
        // after turning, and no change to the crew's cooking rhythm.
        const extra = Look.easy && !p.chef && (was === 'cue' || was === 'gold' || was === 'brown');
        const waiting = teaching && !p.chef && (was === 'cue' || was === 'gold');
        const step = extra ? dt * .45 : dt;
        if (!waiting) p.t += !p.chef && was === 'cue' ? blueStep(p, step) : step;
        if (p.flip !== undefined) p.flip += dt;
        const now = panState(p);
        if (now === was || p.chef) continue;
        if (now === 'gold' || now === 'cue') Sound.play(now === 'gold' ? 'find' : 'tap');
        if (now === 'burnt') Sound.play('thud'), sooty(pans.indexOf(p));
      }
    gossip(dt);
    work(dt);
    // whoever works is paid tonight, by the hour: half a day is half the wage
    if (!run.shut) for (const b of Town.crew) S.dawn.crew[b.id] = Math.min(1, (S.dawn.crew[b.id] || 0) + dt / (DAY_LEN * CLOSE));
    crewWork(dt);
    plates(dt);
    // One pending order per appliance. Recheck both the guest and the job
    // before handing it to the player, since a chef may already have helped.
    for (const c of folk) if (c.nextUp) {
      if (c.st !== 'order' || jobs.some(j=>j.o===c)) c.nextUp = false;
      else if (!allBusy(c.dish) && jobs.length < 4 && !jobs.some(j=>j.k==='read')) {
        c.nextUp = false;
        todo({k:'cook',o:c});
      }
    }
    if (run.last && !folk.length) {
      // the last crumbs, unless nobody feels like it
      run.tidy = (run.tidy || 0) + dt;
      if ((!soil.length && !bagBy && !lastBag()) || run.tidy > (S.total ? 14 : 30)) shutting(dt);
    } else run.tidy = 0;
  }
  // Nothing may jam the kitchen for good: a plate nobody wants any more is cleared away when the room is needed,
  // and a guest whose plate went missing simply orders again
  function plates(dt) {
    const wants = (p) => folk.some((c) => c.dish === p.dish && ['walk', 'look', 'talk', 'order', 'cook'].includes(c.st)),
      full = ready.length > 3 || held.length >= hands3() || (run.last && !pans.some(Boolean));
    for (const L of full ? [ready, held] : []) {
      const i = L.findIndex((p) => !wants(p));
      if (i < 0 || (L[i].old = (L[i].old || 0) + dt) < 4) continue;
      L.splice(i, 1);
      Sound.play('clean');
      if (L === held) hands(Town.you, held), emote(Town.you, 'icon:bin', 1.2);
    }
    const all = [...held, ...ready, ...carried(), ...pans];
    for (const c of folk) if (c.st === 'cook' && !all.some((p) => p?.c === c)) c.st = 'order';
    // the menu changed while everything was cooking: what it needs comes out as soon as a place is free
    if (folk.some((c) => c.st === 'order' && !kitsFor(c.dish).length)) setBar();
  }
  /* ---------- guests are people: they talk, they sulk, they mind the mess (words: guests.js) ---------- */
  // somebody who has eaten well may sit down at the piano, one at a time and a few a day
  function piano(c) {
    const P = jobs.some(j=>j.k==='music') || c.sad || S.total < 1 || folk.some((q) => q.st === 'keys') || (run.keys || 0) > 3 || clock < (run.quiet || 0) ? null : Room.piano();
    if (!P || Room.outside(Room.TB[c.tb][1]) || Math.random() > (S.gig.keys ? 0.24 : 0.8)) return null;
    run.keys = (run.keys || 0) + 1;
    return P;
  }
  function recite(c, there) {
    const b = c.b,
      others = () => folk.filter((q) => q !== c && q.b.sit && !q.sad);
    if (!c.playing) {
      if (!there) return;
      const k = Music.skillOf(c.who, c.look),
        r = Music.recital(k);
      Object.assign(c, { playing: k + 1, t: 0, ends: r.secs });
      b.ry = c.P.ry;
      b.gaze = null;
      b.R.touch = k;
      gesture(b, 'keys', r.secs);
      Sound.perform(r.notes, r.secs);
      if (!S.gig.keys) (S.gig.keys = 1), toast('Somebody found the piano!', 'decor:piano');
      return;
    }
    const k = c.playing - 1;
    if (!c.bowed) c.t = Math.max(c.t, Sound.played()); // the song does not wait while you read a page
    if (c.t < c.ends) {
      if (!calm && Math.random() < 0.05) Life.puff('note', b.x + (Math.random() - 0.5) * 0.7, b.y + 1.7, b.z, (Math.random() - 0.5) * 0.4, 0.5, 0, 0.17, 2, k ? '#ffd24d' : '#9a8fa8');
      // how it goes down: half way through they cannot hide it
      if (c.t > c.ends * 0.45 && !c.heard) {
        c.heard = 1;
        for (const q of others()) emote(q.b, ['bang', 'question', 'note', 'heart'][k], 2.6), k > 1 && gesture(q.b, 'nod', c.ends * 0.5);
        if (!k) for (const s of Town.crew) emote(s, 'bang', 2);
      }
      return;
    }
    if (!c.bowed) {
      c.bowed = 1;
      c.ends += 0; // a bow, whatever it was
      b.ry = 0;
      gesture(b, 'bow', 1.3);
      if (c.who) say(b, Music.PLAYS[c.who]?.[1] || '', 4);
      const L = others();
      for (const q of L) gesture(q.b, k ? 'clap' : 'look', k > 2 ? 2.6 : 1.4);
      if (k && L.length) Sound.play('clap', Math.min(9, L.length + 1));
      if (k > 2) {
        // the hat goes round
        const n = Math.max(5, Math.round((avg() * (0.25 + 0.1 * L.length)) / 5) * 5),
          [x, y] = spot(c);
        for (const q of L) emote(q.b, 'heart', 2.4);
        earn(n);
        float(x, y - 10, '+' + num(n), '#ffd24d', 28);
        Service.pay(b.x, b.y + 1, b.z, 6, Service.tink);
      }
      run.quiet = clock + 12;
      return;
    }
    if (c.t < c.ends + 1.3) return;
    c.st = 'leave';
    b.path = Room.offPiano(c.P, c.id % 2);
  }
  const late = () => Math.max(48, 82 - coveLevel()) + GuestBook.current(S).comfort,
    // dirt that nobody can overlook any more
    filthy = () => S.total > 0 && soil.length + (binFull() ? 2 : 0) > 3 + seatsNow() * 0.4,
    busyMouth = (b) => TableTalk.speaking(b) || Bubbles.list.some((q) => q.kind === 'say' && q.body === b);
  function sulk(c) {
    c.sad = 1;
    emote(c.b, 'sad', 4);
    if (c.who) TableTalk.aside(c, rnd(GUESTS[c.who].slow));
    if (!S.hints.sulk) (S.hints.sulk = 1), toast('See the sad face? Tap the guest to say hello.', 'icon:emo-sad');
  }
  // you went over and said sorry: they wait a little longer, once
  function soothe(c) {
    c.sad = 0;
    c.sorry = 1;
    c.w *= 0.55;
    emote(c.b, 'heart', 1.6);
    if (c.who) TableTalk.aside(c, GUESTS[c.who].sorry);
    gesture(Town.you, 'bow', 0.7);
    Sound.play('heart');
  }
  // somebody has nodded off: a blanket round the shoulders, very quietly
  function tuckIn(c) {
    const y = Town.you,
      [x, z] = spot(c);
    if (!Naps.tuck(c, y)) return;
    y.ry = Math.atan2(c.b.x - y.x, c.b.z - y.z);
    gesture(y, 'tuck', 2.12);
    Sound.play('cloth');
    buzz(8);
    c.visit = Math.min(1, (c.visit || 0) + 0.25);
    if (c.spotless != null) c.spotless = Math.min(1, c.spotless + 0.25);
    later(1.8, () => {
      emote(c.b, 'heart', 1.6);
      Sound.play('heart');
      if (c.reg) (S.pts[c.reg.id] = (S.pts[c.reg.id] || 0) + 2), heart(2, x, z);
    });
    addXp(XP.heart);
  }
  Naps.init({
    calm,
    day: () => S.total,
    // With every seat taken, last may still be unset after the bell. Never
    // start a new nap then. A guest already tucked in finishes theirs.
    ok: (c) => S.total > 1 && phase === 'open' && clock < CLOSE * DAY_LEN && !run.last && !run.closing && !c.lucky && !c.sad && !c.treat && c.b.z < Room.d,
    z: (b) => emote(b, 'sleep', 1),
    begun(c) {
      Town.unplate(c);
      if (!S.hints.doze) later(3.4, () => c.doze && ((S.hints.doze = 1), toast('Somebody nodded off. Tuck them in!', 'icon:blanket')));
    },
    woke: (c, warm) => warm && later(1.3, () => (emote(c.b, c.reg ? 'heart' : 'star', 1.6), Sound.voice?.(c.b.look, 'happy'))),
  });
  // friendships suffer too, never below nothing
  function blame(c, n) {
    const id = c.reg.id,
      [x, y] = spot(c);
    S.pts[id] = Math.max(0, (S.pts[id] || 0) - n);
    float(x + 30, y + 6, '♥ −' + n, '#cfd9e2', 20);
  }
  let hush = 0; // until somebody may speak up again
  function rememberPair(exchange) {
    (run.chats ||= []).push(exchange);
    if (run.chats.length > 4) run.chats.shift();
    S.overheard = [exchange, ...recentTalk()].slice(0, 4);
  }
  const conversation = lines => '<section class="exchange">' + lines.map(([name, line]) =>
    '<p><strong>' + esc(name) + '</strong> ' + esc(line) + '</p>').join('') + '</section>';
  const recentTalk = () => Array.isArray(S.overheard) ? S.overheard.slice(0,4).filter(pair =>
    Array.isArray(pair) && pair.length === 2 && pair.every(line => Array.isArray(line) && line.length === 2 && line.every(word => typeof word === 'string'))) : [];
  function cafeJournal() {
    const recent = recentTalk();
    return recent.length ? '<details class="chats"><summary>Overheard in the café</summary>' + recent.map(conversation).join('') + '</details>' : '';
  }
  function friendChat(id) {
    const past = S.guest.last[id];
    if (!past || !Object.prototype.hasOwnProperty.call(GUESTS, past.to)) return '';
    const title = '<i data-i="folk:' + past.to + ':40"></i>Last chatted with ' + esc(whoIs(past.to));
    const pair = Gossip.read(S.guest, id);
    if (!pair) return '<p>' + title + '</p>';
    return '<details class="chats"><summary>' + title + '</summary>' +
      conversation(pair.map(([who, line]) => [whoIs(who), line])) + '</details>';
  }
  function gossip(dt) {
    if (S.total < 1 || run.shut) return;
    Together.waitForPairs(dt, folk);
    hush -= dt;
    if (TableTalk.tick(dt, folk)) return;
    if (hush > 0) return;
    const L = folk.filter((c) => c.b.sit && c.st !== 'leave' && !busyMouth(c.b));
    if (filthy() && !(run.moan > clock)) {
      const c = rnd(L.filter((c) => (c.who ? !c.moan : (run.grumbles || 0) < GRUMBLES.length)));
      if (c) {
        c.moan = 1;
        run.moan = clock + 14;
        hush = 5;
        TableTalk.aside(c, c.who ? GUESTS[c.who].mess : GRUMBLES[(run.grumbles = (run.grumbles || 0) + 1) - 1]);
        if (!S.hints.mess) (S.hints.mess = 1), toast('Guests tip less when the café’s messy', 'icon:broom');
        return;
      }
    }
    const N = L.filter((c) => c.who && !c.sad && ['order','cook'].includes(c.st) && c.b.R?.g.visible);
    for (const p of N)
      for (const q of N) {
        if (p.id >= q.id || Together.busy(p) || Together.busy(q) || Together.soon(p) || Together.soon(q) || Together.rivals(p.who, q.who) || Math.hypot(p.b.x - q.b.x, p.b.z - q.b.z) > 4.3) continue;
        const talk = Gossip.talk(S.guest, p.who, q.who, S.total);
        if (!talk) continue;
        const [one, two] = talk[0][0] === p.who ? [p, q] : [q, p];
        rememberPair(TableTalk.start(one, two, [talk[0][1], talk[1][1]]));
        hush = 16;
        return;
      }
    // Let day visitors join in too, including on reduced motion. Give familiar stories first choice.
    const waiting = L.filter((c) => c.b.R?.g.visible && !c.sad && ['order', 'cook'].includes(c.st) && !Together.busy(c) && !c.pal);
    for (const a of waiting) for (const b of waiting) {
      if (a.id >= b.id || (a.who && b.who) || !Banter.near(a, b)) continue;
      const exchange = TableTalk.visit(a, b, S.total);
      if (exchange) {
        rememberPair(exchange);
        hush = 21;
        return;
      }
    }
    hush = 1;
  }
  // is this spot taken by somebody who stands there, you or another helper?
  const NEAR = 0.52,
    ASIDE = [0.6, 1.1, 1.7, 2.3].flatMap((d) => [[d, 0], [-d, 0], [0, d], [d * 0.7, d * 0.7], [-d * 0.7, d * 0.7], [0, -d]]),
    taken = (b, x, z) => {
      for (let i = -1; i < Town.crew.length; i++) {
        const o = i < 0 ? Town.you : Town.crew[i];
        if (o === b) continue;
        const [X, Z] = o.path.length ? (i < 0 ? [99, 99] : o.path[o.path.length - 1]) : [o.x, o.z]; // a helper on the way counts where they are going
        if (Math.hypot(X - x, Z - z) < NEAR) return true;
      }
      return false;
    };
  // walks a helper somewhere; true once they are there
  function sendTo(b, key, x, z, dt, sp) {
    // somebody came to stand where this one waits with nothing to do: make room
    if (b.goal === key && !b.path.length && (key === 'home' || key[0] === 'w') && taken(b, b.x, b.z)) b.goal = '';
    if (b.goal !== key) {
      b.goal = key;
      if (taken(b, x, z))
        for (const [s, d] of ASIDE) {
          const [X, Z] = Room.collide(x + s, z + d);
          if (taken(b, X, Z) || (z > Room.COUNTER.z) !== (Z > Room.COUNTER.z)) continue; // on this side of the counter
          x = X; // beside them
          z = Z;
          break;
        }
      b.path = Math.hypot(x - b.x, z - b.z) < 0.2 ? [] : Room.path(b.x, b.z, x, z);
    }
    return Town.go(b, dt, sp);
  }
  // Everybody goes outside for some tea now and then, and you keep things going. One star: three times a day, five stars: some days not at all.
  const rests = { day: -1 };
  function resting(b, dt, sp, free) {
    const id = b.id,
      sk = S.staff[id] || 1;
    if (rests.day !== S.total) {
      for (const k in rests) delete rests[k];
      rests.day = S.total;
    }
    const L = (rests[id] ||= Array.from({ length: S.total ? [3, 2, 2, 1, Math.random() < 0.5 ? 1 : 0][sk - 1] : 0 }, (_, i, n = [3, 2, 2, 1, 1][sk - 1]) => DAY_LEN * (0.2 + (0.5 * (i + 0.2 + Math.random() * 0.6)) / n)));
    if (!b.off) {
      while (L.length && clock > L[0] + 30) L.shift(); // the cafe was closed then
      if (!L.length || clock < L[0] || !free || Town.crew.some((o) => o.off)) return false;
      L.shift();
      b.off = { t: 0, len: 16 - sk * 1.6, at: Room.rest() };
      b.goal = '';
      b.act = null;
      const remind = !Town.crew.some((o) => o !== b && o.duty.role === b.duty.role) && (S.saw.rest = (S.saw.rest || 0) + 1) < 3;
      if (remind) toast(`${STF[id].name} needs a break. Over to you!`, 'staff:' + id);
      else if (!L.told) TableTalk.helper(b, id, STF[id].name, BREAKS[id]?.[0], true);
      else emote(b, 'icon:cup', 2);
    }
    const o = b.off;
    if (!sendTo(b, 'break', ...o.at, dt, sp)) return true;
    if (!o.t) {
      hands(b, [{ dish: 'tea' }]);
      emote(b, 'note', 2);
    }
    b.ry = 0.5;
    if ((o.t += dt) < o.len) return true;
    hands(b, []);
    b.off = null;
    b.goal = '';
    if (!L.told) TableTalk.helper(b, id, STF[id].name, BREAKS[id]?.[1], false);
    else emote(b, 'note', 1.5);
    L.told = true; // later breaks today only need a picture
    return false;
  }
  // Several of a kind share the work: whatever one of them is on the way to (b.duty) the others leave alone.
  const spare = (b, k, v) => !Town.crew.some((o) => o !== b && o.duty[k] === v);
  function crewWork(dt) {
    if (run.shut) return;
    for (const b of Town.crew) WORK[b.duty.role]?.(b, dt);
  }
  function cooking(b, dt) {
    const id = b.id,
      my = b.duty,
      sk = S.staff[id],
      sp = (3.2 + sk * 0.5) * SERVICE_PACE;
    my.c = null;
    my.k = -1;
    if ((b.hold = (b.hold || 0) - dt) > 0) return;
    if (b.plate) {
      // from the stove to the slate, on foot
      if (!sendTo(b, 'slate', Room.toPass(Math.min(3, ready.length), b.x, Room.CHEF)[0], Room.CHEF, dt, sp + 0.6)) return;
      const L = [b.plate];
      if (putDown(b, L)) (b.plate = null), (b.hold = 0.2);
      return;
    }
    if (resting(b, dt, sp, !pans.some((p) => p?.chef === id))) return;
    // What is on the stove goes first, then the next order. Three stars and more take whatever is close by; a beginner runs along the bench.
    const plan = sk > 2;
    let i = plan ? pressing(b, sp) : pans.findIndex((p) => p?.chef === id && (panState(p) === 'burnt' || (p.t > p.len + p.off && ready.length < 4)));
    if (i < 0) i = pans.findIndex((p) => p?.chef === id && !p.turned && p.t > p.len * p.turn && p.t < p.len);
    // A player can clear their own mistake. After a short pause, an available cook can rescue the order.
    if (i < 0) {
      i = pans.findIndex((p, k) => p && !p.chef && p.t >= p.len + burnAfter(k) + 2.5 && spare(b, 'k', k) && !jobs.some((j) => j.k === 'ring' && j.i === k));
      if (i >= 0) my.k = i;
    }
    if (i >= 0) {
      if (!sendTo(b, 'r' + i, ...Room.toRing(i), dt, sp)) return;
      b.ry = Math.PI;
      b.hold = 0.35;
      const p = pans[i];
      if (p.t < p.len) {
        turn(p);
        gesture(b, 'shake', 0.4);
      } else {
        const plate = lift3(i, 1 + 0.07 * sk);
        if (plate) hands(b, [(b.plate = plate)]);
        else emote(b, 'sweat', 1.2);
      }
      return;
    }
    const place = (dish) => freeRing(dish, (i) => spare(b, 'k', i)),
      L = folk.filter((c) => c.st === 'order' && c.t > 2.6 - sk * 0.4 && !allBusy(c.dish) && !jobs.some((j) => j.o === c) && spare(b, 'c', c) && place(c.dish) >= 0).sort((a, b) => a.id - b.id); // whoever came first, also when their first plate was burnt
    let c = L[0],
      free = c ? place(c.dish) : -1;
    if (plan) {
      // of the first few orders the one that is quickest begun, but nobody is passed over for long
      let best = 1e9;
      for (let m = 0; m < L.length && m < 4; m++) {
        const o = L[m];
        for (const k of kitsFor(o.dish)) {
          const n = pans[k] || !spare(b, 'k', k) ? 1e9 : farTo(b, k, sp) + (makes(k).quick || 1) - Math.max(0, o.w - 12) * 0.12 - (b.goal === 'n' + k ? 0.4 : 0);
          if (n < best) (best = n), (c = o), (free = k);
        }
      }
    }
    if (c && free >= 0) {
      my.c = c;
      my.k = free;
      if (!sendTo(b, 'n' + free, ...Room.toRing(free), dt, sp)) return;
      b.ry = Math.PI;
      b.hold = 0.9 - sk * 0.12;
      gesture(b, 'pick', 0.45);
      startPan(c, free, id);
      my.c = null;
      my.k = -1;
      return;
    }
    // nothing to do yet: wait beside what will be ready next
    let soon = -1;
    if (plan) for (let k = 0; k < pans.length; k++) if (pans[k]?.chef === id && (soon < 0 || pans[k].len - pans[k].t < pans[soon].len - pans[soon].t)) soon = k;
    if (soon >= 0) sendTo(b, 'w' + soon, ...Room.toRing(soon), dt, sp) && (b.ry = Math.PI);
    else if (sendTo(b, 'home', ...waitAt(b, Room.HOME.cook), dt, sp)) b.ry = 0;
  }
  const carried = () => Town.crew.flatMap((b) => [...b.duty.L, b.plate]); // the plates in the hands of the staff
  const farTo = (b, i, sp) => Math.abs(Room.toRing(i)[0] - b.x) / sp; // seconds to walk there
  // the pan that needs the cook first, or -1: the closest, sooner still when it will not wait
  function pressing(b, sp) {
    let at = -1,
      least = 1e9;
    for (let i = 0; i < pans.length; i++) {
      const p = pans[i];
      if (p?.chef !== b.id) continue;
      const done = panState(p) === 'burnt' || (p.t > p.len + p.off && ready.length < 4);
      if (!done && !(!p.turned && p.t > p.len * p.turn && p.t < p.len)) continue;
      const n = farTo(b, i, sp) + (done ? 0.3 - Math.max(0, p.t - p.len) * 0.5 : 0.2) - (b.goal === 'r' + i ? 0.4 : 0);
      if (n < least) (least = n), (at = i);
    }
    return at;
  }
  // where somebody waits when there is nothing to do: side by side with the others of their kind
  const BESIDE = [0, 0.95, -0.95, 1.9, -1.9],
    waitAt = (b, [x, z]) => {
      let n = 0;
      for (const o of Town.crew) {
        if (o === b) break;
        if (o.duty.role === b.duty.role) n++;
      }
      return n ? Room.collide(x + (BESIDE[n] || 0), z) : [x, z];
    };
  function serving(b, dt) {
    const my = b.duty,
      sk = S.staff[b.id],
      sp = (2.5 + sk * 0.65) * SERVICE_PACE,
      cap = sk > 3 ? 2 : 1,
      wants = (p) => folk.find((c) => c === p.c && fits(c, [p])) || folk.find((c) => fits(c, [p]) && spare(b, 'c', c)),
      way = (o, x, z) => Math.hypot(x - o.x, z - o.z);
    my.c = null;
    if (my.p && !ready.includes(my.p)) my.p = null;
    if (resting(b, dt, sp, !my.L.length)) return void (my.p = null);
    if (!my.p && (!my.L.length || (my.L.length < cap && !my.full))) {
      // the next plate nobody is coming for yet; the last one goes to whoever is closer
      const L = ready.filter((p) => spare(b, 'p', p)),
        at = L[0] && Room.toPass(ready.indexOf(L[0]), b.x, b.z);
      if (at && (L.length > 1 || !Town.crew.some((o) => o !== b && o.duty.role === 'run' && !o.off && !o.duty.p && !o.duty.L.length && way(o, ...at) < way(b, ...at) - 0.3))) my.p = L[0];
    }
    if (my.L.length && !my.p) {
      if (!my.full && my.L.length > 1) {
        // two plates: the nearer table first
        const [c, d] = my.L.map(wants);
        if (c && d && way(b, ...Room.TB[d.tb]) < way(b, ...Room.TB[c.tb])) my.L.reverse(), hands(b, my.L);
      }
      my.full = 1;
      const c = wants(my.L[0]);
      if (!c) {
        my.L.shift(); // nobody wants it any more
        return hands(b, my.L);
      }
      my.c = c;
      if (!sendTo(b, 's' + c.id, ...Room.toTable(c.tb, b.x, b.z), dt, sp)) return;
      serve(c, my.L, 1);
      my.c = null;
      hands(b, my.L);
      return;
    }
    my.full = 0;
    if (my.p) {
      const i = ready.indexOf(my.p);
      if (!sendTo(b, 'p' + i, ...Room.toPass(i, b.x, b.z), dt, sp)) return;
      my.L.push(...ready.splice(i, 1));
      my.p = null;
      b.goal = '';
      hands(b, my.L);
      return;
    }
    // beside the slate, where the next plate will be
    const [x, z] = Room.toPass(0, b.x, 9);
    if (sendTo(b, 'home', ...waitAt(b, sk > 2 ? Room.collide(x - 0.85, z) : Room.HOME.run), dt, sp)) b.ry = 0;
  }
  // the last guest has gone, and somebody who cleans is still on their feet
  const closing = () => !!run.last && !folk.length,
    lastBag = () => S.bin > 0 && Town.crew.some((b) => b.duty.role === 'clean' && !b.off);
  function cleaning(b, dt) {
    const my = b.duty,
      sk = S.staff[b.id],
      sp = (2.3 + sk * 0.6) * SERVICE_PACE,
      busy = jobs[0]?.k === 'clean' ? jobs[0].o : null;
    // the bin: a full one at once, a fairly full one before the next stain, half a one when there is nothing else to do, and what is left at closing
    const scrubbing = b.act === 'scrub' && !b.tug,
      spareTime = !scrubbing && !soil.some((d) => d !== busy && spare(b, 'd', d));
    my.bin =
      bagBy === b ||
      (!b.off &&
        !bagBy &&
        S.bin > 0 &&
        !jobs.some((j) => j.k === 'bin') &&
        !Town.crew.some((o) => o !== b && o.duty.bin) &&
        (my.bin || binFull() || (!scrubbing && S.bin >= BIN_FULL * 0.7) || (spareTime && S.bin >= (closing() ? 1 : BIN_FULL / 2))));
    if (my.bin) {
      if (scrubbing) b.act = null;
      if (takeOut(b, dt, sp)) my.bin = false;
      return;
    }
    if (b.tug) (b.tug = 0), (b.act = null); // somebody else has it
    if (resting(b, dt, sp, true)) return;
    if (binFull()) {
      if (b.act === 'scrub') b.act = null; // you are taking it out
      return;
    }
    if (!soil.includes(my.d) || my.d === busy || (!scrubbing && my.d.tb === undefined && soil.some(d => d.tb !== undefined && d !== busy && spare(b, 'd', d))))
      my.d = soil.filter((d) => d !== busy && spare(b, 'd', d)).sort((p, q) => Number(p.tb === undefined) - Number(q.tb === undefined) || Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0] || null;
    const d = my.d;
    if (!d) {
      if (b.act === 'scrub') b.act = null;
      if (sendTo(b, 'home', ...waitAt(b, Room.HOME.clean), dt, sp)) b.ry = 0;
      return;
    }
    const at = d.tb === undefined ? Room.collide(d.x + 0.45, d.z + 0.3) : Room.toTable(d.tb, b.x, b.z);
    if (!sendTo(b, 'd' + d.id, ...at, dt, sp)) return;
    b.ry = Math.atan2(d.x - b.x, d.z - b.z);
    if (b.act !== 'scrub') gesture(b, 'scrub', 30);
    scrub(d, dt * (0.2 + 0.18 * sk));
    if (!soil.includes(d)) b.act = null;
  }
  const WORK = { cook: cooking, run: serving, clean: cleaning };
  /* how the day breathes: a quiet start, the lunch rush, golden hour, then one last guest */
  const LUNCH = 0.32,
    pace = (f) => (f < 0.14 ? 1.25 : f < LUNCH ? 1.05 : f < 0.56 ? 0.72 : f < 0.76 ? 1 : 1.2);
  /* closing time: everybody takes a bow behind the counter */
  const box3 = new THREE.Box3();
  function shutting(dt) {
    const was = run.shut, line = [Town.you, ...Town.crew],
      late = was < 1.2 && was + dt >= 1.2 && line.some((b) => b.path.length) && (run.wait = (run.wait || 0) + dt) < 5,
      t = (run.shut += late ? 0 : dt),
      at = (s) => was < s && t >= s;
    if (!was) {
      stopPlaying();
      bagBy = null;
      flow = 0;
      showFlow();
      jobs = [];
      ready = [];
      pans = Array(12).fill(null);
      for (const b of line) hands(b, []), (b.off = null);
      held = [];
      for (const b of Town.crew) Object.assign(b.duty, { L: [], p: null, c: null, d: null, k: -1, bin: false }), (b.tug = 0);
      // far enough back that nobody's nose, ears or hat reaches the counter in the bow, the tall ones further than the small
      const wide = Room.SIZES[UPGRADES.filter((u) => u.room && S.own[u.id]).length][0] - 1.5,
        gap = Math.min(1.3, wide / Math.max(1, line.length - 1)),
        tall = (b) => (b.R.g.updateMatrixWorld(true), box3.setFromObject(b.R.inner), box3.max.y - box3.min.y);
      line.sort((p, q) => p.x - q.x); // nobody has to cross over
      line.forEach((b, i) => {
        const z = clamp(Room.COUNTER.z - Room.COUNTER.d - 0.08 - Math.max(0.9, tall(b) * 0.66), 0.12, Room.CHEF);
        b.path = Room.path(b.x, b.z, Room.OX + (i - (line.length - 1) / 2) * gap, z);
      });
      // A second opening can earn missing stars without losing earlier ones.
      run.marks = marks().map((v,i)=>v || !!S.dawn.keptStars?.[i]);
      S.dawn.keptStars = run.marks.slice();
      Curtain.start(run.marks, S.total, gap * (line.length - 1), calm, icons);
      if (Curtain.on.stand) {
        const y = Town.you;
        y.path = Room.path(y.x, y.z, ...Curtain.on.stand);
      }
      for (const b of line) b.R.thank = true;
      $('glow').className = 'dusk';
      if (!soil.length && !S.dawn.shone && S.served > S.dawn.served) {
        // everything shines after a real day's work: a little extra, once a day
        const n = Math.round(avg() * 2);
        S.dawn.shone = 1;
        S.dawn.cleanBonus = n;
        earn(n);
        // The bonus is itemised in Stars and earnings. Keep the stars unobstructed.
      }
    }
    Curtain.time(t);
    for (const b of line) {
      if (Town.go(b, dt, 6)) {
        // Turn back to the player before dipping, even after a long walk.
        b.ry = 0;
        b.R.g.rotation.y = Math.atan2(Math.sin(b.R.g.rotation.y), Math.cos(b.R.g.rotation.y)) * Math.exp(-16*dt);
        if (t > 1.2 && t < 2.05 && b.act !== 'bow') gesture(b,'bow',2.55-t);
      }
    }
    // Each helper bows on arrival, including staff still walking at the bell.
    if (at(1.3)) Sound.play('bell');
    if (at(2.5)) {
      const n = Curtain.on.count;
      for (const [i, b] of line.entries()) {
        const alt = (i + S.total) % 2;
        const act = calm ? 'wave' : n === 3 ? (alt || b === Town.you ? 'cheer' : 'clap')
          : n === 2 ? (alt ? 'clap' : 'wave') : n === 1 ? 'wave' : 'thanks';
        gesture(b, act, 1.05);
      }
    }
    if (at(3.5)) {
      for (const b of line) b.R.thank = false;
      Curtain.finish();
      closeDay();
    }
  }
  const known = (r) => (r.own ? S.here[r.id] : S.met[r.id]),
    around1 = (b) => b && (b === Town.host || Town.pals.includes(b)); // still here: in town, or behind the counter
  const storyDue = (r) => {
    // The handoff has priority even when approached through the journal.
    if (S.letter && [S.letter.by || 'pell', S.letter.to].includes(r.id)) return false;
    const k = S.told[r.id] || 0;
    return k < 4 && (S.pts[r.id] || 0) >= STEPS[k];
  };

  /* ---------- talking: gestures, pictures and very few words ---------- */
  let queue = []; // small things due in a moment, counted in game time
  const later = (secs, fn) => queue.push({ t: secs, fn });
  function tickSoon(dt) {
    nextGem(dt);
    if (!queue.length) return;
    for (const l of queue) l.t -= dt;
    const due = queue.filter((l) => l.t <= 0);
    queue = queue.filter((l) => l.t > 0);
    for (const l of due) l.fn();
  }
  // the one real box, kept for starting over and the welcome back
  function talk(html, who, name) {
    talkOn = true;
    syncBehind();
    $('guide').hidden = true;
    const t = $('talk');
    t.hidden = false;
    t.innerHTML = `<div><span class="who"></span><h3>${esc(name)}</h3>${html}</div>`;
    t.querySelector('.who').append(who.startsWith('staff-') ? icon('staff', who.slice(6), 118) : icon('folk', who, 118));
    icons(t);
  }
  const endTalk = () => {
    talkOn = false;
    syncBehind();
    $('talk').hidden = true;
  };
  function greet(c) {
    // Regulars order directly, including their usual or a seasonal preference.
    const r = c.reg,
      o = onMenu(),
      second = S.total > 1 && Journal.second(r.id, o, clock / (DAY_LEN * CLOSE), weather()),
      fav = second && Math.random() < .67 ? second : o.some((d) => d.id === r.fav) && Math.random() < .5 ? r.fav : pickDish();
    c.second = second;
    c.fav = fav;
    c.dish = fav;
    c.right = true;
    if (!S.met[r.id]) {
      S.met[r.id] = 1;
      const hi = r.hi && rnd(timely(r.hi, ...nowIs())); // only the first time; after that their habits do the talking
      if (hi) S.total ? TableTalk.aside(c, hi, true) : say(c.b, hi);
      if (r.id === 'poppy' && hi === r.hi[0] && weather() === 'rain') spill(c.b.x, c.b.z + 0.9, true); // there they are, the muddy boots
    }
  }
  // one of a friend's four small moments: a gesture, a line, a gift, and a card for the Friends page
  function moment(r, b) {
    const k = S.told[r.id] || 0,
      m = r.ch[k],
      tool = k === 1 && (r.id === 'iris' ? cameraGift : r.id === 'rusty' ? detectorGift : null);
    S.told[r.id] = k + 1;
    Journal.mark(S,r.id,'story','',k);
    // The present itself: a friend’s own old thing for some, else something nice. Yours from now on, also when the page closes or you fall asleep before it is unwrapped
    if (r.id === 'bram' && k === 3) S.clothes.captain = 1;
    else if (!tool) thanksFrom(r.id, k, .24);
    save();
    if (m.act === 'cheer') Greet.play(b, 'love', 'cheer', 2.2);
    else gesture(b, m.act, 2.2);
    readLine(b, m.say, r.name);
    Sound.play('heart');
    later(0.9, () => emote(b, 'icon:m-' + m.pic, 3.3));
    // The reader pauses game time. Hand over a tool on the first beat
    // after the line. The matching keepsake is already in the journal.
    if (tool) later(.36, tool);
    // The keepsake text stays in Friends. Only play the spoken line here.
    later(2.2, () => {
      if (k === 3 && r.id === 'bram') {
        toast('Bram’s cap. Yours now.');
        repaint();
      }
      xpPart(XP_PART.story);
      if (k === 3) later(12.6, prizes);
      save();
      nav();
    });
  }
  // Directed speech waits for its reader. A modal keeps the finishing tap out of the world.
  let dialogueTurn = 0;
  const pages = [], reader = document.createElement('dialog');
  reader.id = 'readLine';
  reader.setAttribute('aria-label', 'Conversation');
  reader.innerHTML = '<button type="button"><strong></strong><span aria-live="polite"></span><small>Tap to continue ›</small></button>';
  document.body.append(reader);
  const nextPage = reader.querySelector('button');
  function showPage() {
    const page = pages[0];
    if (!page) return reader.close();
    nextPage.querySelector('strong').textContent = page.name;
    nextPage.querySelector('span').textContent = page.text;
    nextPage.querySelector('.requestItem')?.remove();
    if (page.decor) {
      const tag = document.createElement('b');
      tag.className = 'requestItem';
      tag.append(icon('decor', page.decor, 44), 'In your box · ' + Decor.BY[page.decor].name);
      nextPage.querySelector('small').before(tag);
    } else if (page.item) {
      const tag = document.createElement('b');
      tag.className = 'requestItem';
      tag.innerHTML = `<i data-i="icon:${itemPic(page.item, page.season)}:48"></i>`;
      tag.append((page.n > 1 ? page.n + ' × ' : '') + ITEMS[page.item].names[page.season]);
      nextPage.querySelector('small').before(tag);
      icons(tag);
    }
    if (!reader.open) {
      letGo();
      reader.showModal();
    }
    reader.scrollTop = 0;
    if (page.voice) Sound.voice?.(page.voice, page.text);
  }
  // A touch on the world can open this dialog on pointerup. On a small
  // screen the browser may then send its click to the newly visible line.
  // Only advance a pointer tap that began here. Keyboard clicks have no detail.
  let pressedLine = null, lineClosed = -Infinity;
  nextPage.onpointerdown = () => { pressedLine = pages[0]; };
  nextPage.onpointercancel = () => { pressedLine = null; };
  nextPage.onclick = e => {
    if (!reader.open || (e.detail && pressedLine !== pages[0])) return;
    pressedLine = null;
    if (pages.length === 1) lineClosed = performance.now();
    pages.shift();
    showPage();
  };
  reader.oncancel = e => { e.preventDefault(); nextPage.click(); };
  function readLine(b, text, name, request) {
    if (!text) return;
    dialogueTurn++;
    pages.push({ item: request?.item, decor: request?.decor, n: request?.n, season: S.season, name: name || b?.r?.name || b?.k?.name || (typeof b?.look === 'string' && FRIENDS.find(r => r.id === b.look)?.name) || '', text, voice: b?.look });
    if (pages.length === 1) showPage();
  }
  const memoryButton = document.createElement('button');
  memoryButton.type = 'button';
  memoryButton.textContent = 'Tap to continue ›';
  $('memory').querySelector('div').append(memoryButton);

  /* ---------- end of day, festivals ---------- */
  function closeDay() {
    hint();
    $('glow').className = '';
    $('over').classList.remove('tight');
    // the cafe is shut, but the day goes on outside until you go to bed
    Town.dropStaff();
    clearFolk();
    flow = 0;
    showFlow();
    phase = 'morning';
    outdoors();
    Town.showPals(true);
    Town.spawnLoot();
    walk = true;
    camera(1);
    dawn();
    nav();
    if (!run.served) Joys.play(Town.you, 'close');
    else {
      shutCard();
      nav();
    }
    save();
  }
  // Leave a stretch of quiet after the shift. One nudge with about 40 seconds left.
  function drowse() {
    if (clock < .94 * DAY_LEN || S.bedReminder === S.total) return;
    // A find, gift or neighbour gets the full moment. Retry as soon as it clears.
    if (!$('catch').hidden || !$('memo').hidden || $('toast').classList.contains('on') ||
        Bubbles.list.some(b => b.kind === 'say' && b.on && !b.dead)) return;
    S.bedReminder = S.total;
    if (!bench) $('main').classList.add('call');
    toast(bench ? 'Stand up when you’re ready for bed.' : 'Bedtime soon. Tap Bed to sleep.', 'icon:moon', 1);
    emote(Town.you, 'sleep', 2.4);
  }
  const nightfall = () => (S.dayIn === DAYS_PER_SEASON - 1 && S.feast !== S.total ? festival() : evening());
  // the hands of the clock, whatever you are doing
  let savedT = 0;
  function passTime(dt) {
    if ((savedT += dt) > 20 && ['morning', 'open', 'evening'].includes(phase) && !busy()) (savedT = 0), save(); // a tablet that runs out of memory gives no warning
    if (sheetOn || talkOn || busy() || !$('card').hidden || !['morning', 'open', 'evening'].includes(phase)) return;
    if (firstLesson() && first(['order', 'cook'])) return;
    const was = clock;
    clock += dt * (phase === 'evening' ? EVENING_RATE : 1); // evenings are long
    if (phase !== 'evening') clock = Math.min(clock, Math.max(was, 0.85 * DAY_LEN)); // however slow the last guests are, or the fish, there is an evening left
    if (phase === 'morning' && canReopen(was) && !canReopen()) nav();
    if (phase === 'evening' && canWalk() && !Fish.on) drowse();
    if (phase === 'morning' && clock > CLOSE * DAY_LEN && canWalk() && !Fish.on && !Bond.on) {
      Sound.play('bell');
      dawn();
      nightfall();
    } else if (phase === 'evening' && walk && clock > DAY_LEN && canWalk() && !Fish.on && !Bond.on) {
      // Let a farewell or letter finish. The limit keeps a crowd from
      // postponing bedtime forever. Choosing Bed still works immediately.
      if (clock < DAY_LEN + 6 && Bubbles.list.some(b => b.kind === 'say' && b.on && !b.dead)) return;
      sleep(!Nest.here(Town.you.x));
    }
  }
  function festival() {
    bench && stand(); // or the camera stays with the empty bench
    Bond.stop(); // or a friend who is no longer there keeps you from doors and bed
    phase = 'fest';
    walk = false;
    Town.dropStaff();
    clearFolk();
    outdoors();
    Town.toBeach();
    const lines = S.year === 0 ? [[FEST_OPEN[S.season], 0], ...FEST[nthOf(S.season)]] : FEST_AGAIN.map((l) => [l, 1.25]),
      eyes = festsSeen() > 1 ? [1, 1] : festsSeen() ? [0.9, 0] : [0, 0];
    fest = { i: 0, p: S.year ? 0.3 : 0, lines, eyes, eo: [0, 0] };
    nav(); // no button stays, not those for the camera, the detector and the furniture either
    $('hud').hidden = true;
    repaint();
    const over = fest,
      next = () => {
        if (fest !== over || phase !== 'fest') return;
        if (++fest.i < lines.length) return show();
        hint();
        $('hud').hidden = false;
        S.feast = S.total; // opening the game again that evening does not play it once more
        evening();
      },
      show = () => {
        const i = fest.i,
          [l, p] = lines[i];
        fest.to = p;
        if (festsSeen() === 1 && i === 2) fest.eyes = [0, 0]; // back to sleep
        hint(esc(l) + '<button type="button">Tap to continue ›</button>', next);
        for (const b of Town.pals) {
          gesture(b, p > 0.3 ? (i === lines.length - 1 ? 'wave' : 'cheer') : 'look', 3);
          if (p > 0.3) later(0.3 + Math.random() * 0.9, () => phase === 'fest' && emote(b, i === lines.length - 1 ? 'heart' : 'bang', 2.4));
        }
        if (p > 0.3 && p !== lines[i - 1]?.[1]) Sound.play('oom');
        else Sound.play('bell');
      };
    show();
  }
  function tease() {
    if (S.dayIn === DAYS_PER_SEASON - 2) return `${SEASONS[S.season].fest} tomorrow!`;
    if (Eclipse.day(S.season, S.dayIn + 1)) return 'Tomorrow the moon crosses the sun!';
    if (S.dayIn === DAYS_PER_SEASON - 1) return `${SEASONS[(S.season + 1) % 4].name} tomorrow!`;
    if (!S.here.burl) return 'A cart full of wood arrived...';
    if (mover(S.total + 1) || (!S.finlo && S.here.burl && S.total >= 5 && S.total + 1 - S.moved >= 5 && coveLevel() > 2)) return 'Somebody is packing a suitcase...';
    // The rest can wait for the calendar. Only call out tomorrow's events.
    return '';
  }
  function evening() {
    TableTalk.clear();
    phase = 'evening';
    clock = Math.max(clock, CLOSE * DAY_LEN);
    walk = false;
    Town.dropStaff();
    flow = 0;
    showFlow();
    if (festsSeen() === 3 && S.dayIn === DAYS_PER_SEASON - 1) setTimeout(() => toast('Oom’s blessing: +25%'), 600);
    const go = () => {
      card();
      const tip = tease();
      if (gigOn()) toast('Rory’s singing on the stage tonight!', 'folk:rory');
      else if (tip) toast(tip, 'icon:moon');
      if (!Town.pals.length || Town.pals[0].fest) Town.evening();
      else {
        const first = Town.pals.length;
        Town.owners();
        Life.startRoutines(Town.pals, true, S, first);
      }
      walk = true;
      save();
      nav();
      if (inside(Town.you.x)) camera(1); // as in stroll()
    };
    if (S.contest?.day === S.total && S.contest.mine > 0 && S.contest.place === undefined) return podium(go);
    go();
  }
  // one day further in the calendar
  function turnDay() {
    S.total++;
    if (S.task.cafe?.firstDone) newTask('cafe', 0);
    S.dayIn++;
    S.now = clock = 0;
    if (S.dayIn < DAYS_PER_SEASON) return false;
    S.dayIn = 0;
    S.season = (S.season + 1) % 4;
    if (S.season === FIRST) S.year++;
    return true;
  }
  // a big team is told of by the job, so that the evening stays short: [{ id: who stands for them, ids, name }]
  const TEAM = { run: 'servers', cook: 'cooks', clean: 'cleaners', keep: 'keepers' };
  function team(ids) {
    const one = (id) => ({ id, ids: [id], name: STF[id].name });
    if (ids.length < 5) return ids.map(one);
    return Object.keys(TEAM).flatMap((k) => {
      const L = ids.filter((id) => STF[id].role === k);
      return L.length > 1 ? [{ id: L[0], ids: L, name: `${L.length} ${TEAM[k]}` }] : L.map(one);
    });
  }
  // A full shift for the current roster and what would actually be due now.
  // Keep anyone who finished earlier in the second figure only.
  function shiftLine() {
    const team = Object.keys(TEAM).flatMap(role => onShift(role)).filter(id => S.staff[id] && STF[id]),
      day = team.reduce((n,id) => n + wageOf(STF[id]), 0),
      due = payday(S.dawn.crew).wages,
      roles = Object.keys(TEAM).map(k => {
        const ids = team.filter(id => STF[id].role === k), n = ids.length;
        return n ? `<span><i data-i="staff:${ids[0]}:34"></i>${n} ${n > 1 ? TEAM[k] : TEAM[k].slice(0, -1)}</span>` : '';
      }).join(''),
      former = Object.keys(S.dawn.crew).some(id => S.dawn.crew[id] > 0 && S.staff[id] && !team.includes(id)),
      keep = onShift('keep').length,
      price = (label,n) => `<span>${label} <b>${exact(n)} Cove Coin${n === 1 ? '' : 's'}</b></span>`;
    if (!day && !due) return '<p class="none">Everyone’s off duty. Tap Back to work to bring someone in.</p>';
    return `<div class="rosterPay">
        ${day ? price('Full day', day) : ''}
        ${due ? price(keep ? 'If you finish now' : 'Wages so far', due) : ''}
        ${keep ? '<small>Night keeper · '+(awayPay(8)>awayPay(8,true)?'up to '+exact(awayPay(8)-awayPay(8,true))+' extra Cove Coins in 8 real hours.':'your jar earns more after your first shift.')+'</small>' : ''}
        ${former && due ? '<small>Includes earlier shifts today.</small>' : ''}
      </div>
      ${roles ? `<div class="tips team"><b>On shift</b>${roles}</div>` : ''}
      <p class="payNote">Wages come from the till at bedtime.${team.length > keep ? ' You and your café staff share tips.' : ''}</p>`;
  }
  // the tips of the day, and who gets what
  function tipLine() {
    const t = S.dawn.tips;
    if (!t?.all) return '';
    const L = team(Object.keys(t.by).filter((id) => STF[id]));
    if (!L.length) return Number.isFinite(S.dawn.dishSales) ? '' : `<div class="tips"><i data-i="icon:coin:24"></i><b>Tips ${exact(t.all)}, all yours</b></div>`;
    return `<div class="tips"><i data-i="icon:coin:24"></i><b>Tips ${exact(t.all)}</b><span>You ${exact(t.you)}</span>${L.map((g) => `<span><i data-i="staff:${g.id}:30"></i>${g.name} ${exact(g.ids.reduce((n, id) => n + t.by[id], 0))}</span>`).join('')}</div>`;
  }
  // how it went, when the cafe has shut
  function marks() {
    const d = S.dawn, fed = d.n - (d.lost || 0);
    return [fed > 0 && d.glad / d.n >= 0.7, fed > 0 && d.just >= fed * 0.5, fed > 0 && !soil.length];
  }
  function dayDetails(d, fed, earned) {
    const b = d.lastBill, rows = [],
      amount = n => Math.round(n).toLocaleString('en'),
      row = (label, n, cls = '') => rows.push(`<div class="${cls}"><span>${label}</span><b>${n}</b></div>`),
      add = (label, n) => n && row(label, (n > 0 ? '+' : '') + amount(n));
    if (b && D[b.id]) {
      rows.push(`<h3>Last order · ${esc(D[b.id].name)}</h3>`);
      if (b.listed != null) {
        const tag = b.special ? ' · daily special' : b.popular ? ' · popular today' : '';
        row('Menu price' + tag, amount(b.listed));
        add([b.q === 2 ? 'Just right' : b.q && 'Cooking', b.chef && 'Chef skill'].filter(Boolean).join(' + ') || 'Cooking', b.food - b.listed);
      } else {
        // Saved before the menu included service.
        row('Menu price', amount(b.base));
        add([b.popular && 'Popular today', b.special && 'Daily special'].filter(Boolean).join(' + ') || 'Rounding', b.today - b.base);
        add(['Service', b.q === 2 ? 'Just right' : b.q && 'Cooking', b.chef && 'Chef skill'].filter(Boolean).join(' + '), b.food - b.today);
      }
      add(b.lucky ? 'Lucky visit and streak' : 'Cooking streak', b.price - b.food);
      row('Dish', amount(b.price), 'sum');
      if (b.tip) row(b.tip === b.mine ? 'Tip' : 'Your share of ' + amount(b.tip) + ' in tips', '+' + amount(b.mine));
      row('You earned', amount(b.price + b.mine), 'sum');
    }
    const due = wageLines(d.crew).reduce((n, line) => n + line.n, 0);
    rows.push('<h3>Today’s shift</h3>');
    if (Number.isInteger(d.cooked) && (fed > d.cooked || fed > d.byHand)) {
      if (d.cooked) row('Just right · you', `${d.mine} of ${d.cooked}`);
      if (fed > d.cooked) row('Just right · cooks', `${d.just - d.mine} of ${fed - d.cooked}`);
    }
    if (fed && Number.isInteger(d.byHand)) row('Served by you', `${d.byHand || 0} of ${fed}`);
    if (d.lost) row('Left before their meal', amount(d.lost));
    if (d.variety) row('Menu variety bonus', '+'+amount(d.variety));
    if (d.personal) row('Personal service bonus', '+'+amount(d.personal));
    if (S.bestHand && d.byHand === S.bestHand) row('Personal best · served by you', amount(S.bestHand));
    if (S.bestStreak) row('Best “Just right” streak', amount(S.bestStreak));
    const tips = d.tips?.you || 0, clean = d.cleanBonus || 0;
    if (Number.isFinite(d.dishSales)) {
      row('Meal earnings', amount(d.dishSales));
      add('Your tips', tips);
      add('Other earnings', run.coins - d.dishSales - tips - clean);
    }
    add('Sparkling clean', clean);
    row('Café till', amount(run.coins), 'sum');
    if (S.best > 0) row('Previous best', amount(S.best));
    if (due) row('Wages at bedtime', amount(due));
    row('Hearts', amount(run.hearts));
    if (d.decorTips) rows.push('<p>' + d.admirers + (d.admirers === 1 ? ' guest loved' : ' guests loved') + ' your décor · ' + amount(d.decorTips) + ' extra in tips</p>');
    if (canReopen()) rows.push('<p>You can reopen today. Your totals carry over.</p>');
    if (d.mess > 0) rows.push(`<p>Guests left ${amount(d.mess)} fewer ${d.mess === 1 ? 'coin' : 'coins'} in tips while the café was messy. It’s how tidy you leave it that counts for the star.</p>`);
    const goals = [
      ['Happy guests', (d.n ? Math.floor(100 * d.glad / d.n) : 0) + '% happy · Aim for 70%'],
      ['Good cooking', d.just + ' of ' + fed + ' just right · Aim for half'],
      ['Clean café', 'Tidy the tables and floor before closing']
    ].map(([name, hint], i) => '<li><b>' + (earned[i] ? '★ ' : '☆ ') + name + '</b><small>' + hint + '</small></li>').join('');
    return `<details class="bill"><summary>View details</summary><ul class="starGoals">${goals}</ul>
      <p>You keep today’s stars until bedtime.</p>${rows.join('')}${tipLine()}</details>`;
  }
  function shutCard() {
    const D1 = S.dawn,
      fed = D1.n - (D1.lost || 0),
      estimate = payday(D1.crew),
      won3 = run.marks || marks(),
      good = won3.filter(Boolean).length,
      title = ['Thanks for today', 'A cosy day', 'What a lovely day!', 'What a lovely day!'][good],
      tip = ['Say hello while your guests wait.', D1.cooked && D1.mine < D1.cooked ? 'For “Just right”, tap blue, then gold.' : 'Aim for “Just right” on half the dishes.', 'Tidy up before closing to earn a star.'][won3.indexOf(false)],
      level = coveLevel(), up = level > (D1.reportLevel ?? run.lv ?? level);
    D1.reportLevel = level;
    const stars = ['Happy guests', 'Good cooking', 'Clean café'].map((name,i) =>
      '<div class="' + (won3[i] ? 'on' : '') + '" aria-label="' + name + (won3[i] ? ' earned' : ' not earned') + '"><span class="' + (won3[i] ? 'on' : '') + '" style="--i:' + i + '"><i data-i="icon:star:62"></i></span></div>').join('');
    const note = estimate.covered ? 'The cove covers ' + exact(estimate.covered) + ' in wages. Your savings are safe.' :
      (estimate.wages ? 'After wages · ' : '') + 'Paid at bedtime';
    card('<div class="shiftReport"><section class="dayStars"><h2>' + title + '</h2><div class="rate" aria-label="' + good + ' of 3 stars">' + stars + '</div></section>' +
      '<div class="resumeLine"><b><i data-i="icon:coin:34"></i>+' + exact(estimate.net) + (estimate.net === 1 ? ' Cove Coin' : ' Cove Coins') + '</b><small>' + note + '</small></div>' +
      '<p class="servedToday">' + run.served + (run.served === 1 ? ' guest served' : ' guests served') + (up ? ' · Level ' + level + ' reached!' : '') + '</p>' +
      (tip ? '<p class="justs">' + tip + '</p>' : '') + dayDetails(D1, fed, won3) +
      '</div><button class="go" id="next">Continue</button>');
    const report = $('card').querySelector('.shiftReport');
    report.querySelector('.bill').ontoggle = ({target}) => {
      report.scrollTop = target.open ? target.getBoundingClientRect().top - report.getBoundingClientRect().top + report.scrollTop : 0;
    };
    $('card').onclick = (e) => {
      if (e.target.closest('#next')) stroll(), Joys.play(Town.you, 'close'); // now that the card is out of the way
    };
  }
  // to bed: night.js shows it. away: you nodded off outside
  function sleep(away) {
    if (Night.on) return;
    const go = () => {
      const was = $('veil').classList.contains('on');
      phase = 'night';
      walk = false;
      $('toast').classList.remove('on');
      // A dismissed reminder should not delay tomorrow's first discovery.
      toastAt = -1e4;
      toastFor = 0;
      dest = near = null;
      closeAll();
      card();
      hint();
      bench && stand();
      walk = false;
      $('hud').hidden = $('nav').hidden = $('main').hidden = $('act').hidden = true;
      let turn = false;
      Night.start({
        out: away,
        dark() {
          const sum = takings();
          turn = turnDay();
          save();
          Code.make();
          return sum;
        },
        next(wake) {
          const up = () => {
            fest = null;
            morning();
            nestNow();
            walk = false;
            wake();
            $('hud').hidden = $('nav').hidden = $('main').hidden = $('act').hidden = true;
            world();
            Nest.light();
            camera(1);
            dawn();
          };
          if (!turn) return up();
          morning();
          dawn();
          newSeason(up);
        },
        over() {
          walk = true;
          $('hud').hidden = false;
          hudWas = '';
          hud();
          nav();
          save();
          Pets.hello();
          // Hand over the first coin beside its shelf, before the workshop tour.
          if (tableMorning() && !away && !S.gems['t-coin'] && S.best > 0) {
            prizes(true);
          } else {
            if (away) toast('Somebody carried you home.', 'icon:heart');
            else newDayToast();
            prizes();
          }
          later(1.5, offerCode);
          if (owed || S.next.day !== today()) later(1.6, hereAgain);
          if (!tableMorning() && mover()) later(2.8, () => Nest.here(Town.you.x) && toast('Who is that outside?', 'icon:house'));
        },
      });
      if (!was) camera(calm ? 1 : 0);
    };
    if (away || Nest.here(Town.you.x)) return go();
    doorway(1, 'home', go);
  }
  // The estimate on closing and the payment at bedtime use the same shifts.
  function earnedPay(id, part) {
    const time = clamp(Number(part) || 0, 0, 1), rate = wageOf(STF[id]),
      prior = S.dawn.payPrior?.[id];
    if (!prior || !(prior.time > 0 && prior.time <= time) ||
        !(Number.isFinite(prior.amount) && prior.amount >= 0 && prior.amount <= prior.time * rate))
      return time * rate;
    // Round only at settlement, including when somebody trained twice.
    return prior.amount + (time - prior.time) * rate;
  }
  function wageLines(crew) {
    const shifts = { ...crew };
    for (const id of onShift('keep')) shifts[id] = 1;
    return Object.keys(shifts).filter(id => S.staff[id] && STF[id]).map(id => ({
      id, n: Math.round(earnedPay(id, shifts[id])),
    })).filter(line => line.n);
  }
  // Settle once at lights out. A quiet shift never uses savings or creates debt.
  function payday(shifts) {
    const crew = wageLines(shifts), wages = crew.reduce((n, c) => n + c.n, 0);
    const credited = clamp(S.paidTill || 0, 0, S.till), available = S.till - credited;
    return { crew, wages, credited, net: Math.max(0, available - wages), covered: Math.max(0, wages - available) };
  }
  function takings() {
    const { pts, got, served, crew = {} } = S.dawn,
      till = S.till,
      L = FRIENDS.map((r) => ({ r, n: (S.pts[r.id] || 0) - (pts[r.id] || 0) })).filter((x) => x.n && (S.met[x.r.id] || S.told[x.r.id] || S.chatted.includes(x.r.id))),
      part = (id, p) => {
        const k = S.told[id] || 0;
        return k > 3 ? 1 : clamp(p / STEPS[k], 0, 1);
      },
      sum = {
        title: `${SEASONS[S.season].name} ${S.dayIn + 1}`,
        till,
        had: S.coins,
        outside: Number.isFinite(S.dawn.openingPurse) ? S.coins - S.dawn.openingPurse : 0,
        served: S.served - served,
        best: till > S.best && S.best > 0,
        previous: S.best,
        eclipse: S.ecl.day === S.total,
        got: Object.entries(got).filter(([, n]) => n > 0).map(([k, n]) => ['icon:' + itemPic(k, S.season), n]),
        pals: L.sort((a, b) => Math.abs(b.n) - Math.abs(a.n)).map(({ r, n }) => ({ id: r.id, name: r.name, n, ready: storyDue(r), from: part(r.id, pts[r.id] || 0), to: part(r.id, S.pts[r.id] || 0) })),
      };
    Object.assign(sum, payday(crew));
    S.coins += sum.net;
    S.paidTill = S.owe = 0;
    sum.mess = S.dawn.mess || 0;
    Object.assign(sum, bedtime());
    S.best = Math.max(S.best, till);
    const t = S.dawn.tips;
    if (t?.all) {
      sum.tips = { all: t.all, you: t.you };
      for (const c of sum.crew) c.tip = t.by[c.id] || 0;
    }
    sum.crew = team(sum.crew.map((c) => c.id)).map((g) => {
      const L = sum.crew.filter((c) => g.ids.includes(c.id));
      return { id: g.id, name: g.name, n: L.reduce((n, c) => n + c.n, 0), tip: L.reduce((n, c) => n + (c.tip || 0), 0) };
    });
    S.till = 0;
    S.dawn = { openingPurse: S.coins, pts: { ...S.pts }, got: {}, served: S.served, crew: {}, shone: 0, n: 0, glad: 0, just: 0 };
    return sum;
  }
  // once a real day somebody starts a story, from the third evening on
  function bedtime() {
    const N = S.next,
      q = N.told !== today() && S.total > 1 ? Tomorrow.pick(N, S.here, S.pts) : null;
    if (q) (N.story = { who: q.who, day: today() }), (N.told = today());
    const L = [];
    if (N.order) L.push(N.order.pic);
    if (N.story) L.push('gift:letter');
    if (L.length && S.pet) L.push('pet:' + S.pet);
    return { story: q && { ...q, by: whoIs(q.who) }, soon: L };
  }
  // the hour somebody likes to come, as people say it: seven in the morning until closing time
  const hourOf = (id) => {
    const t = Gossip.hour(id) * CLOSE,
      h = Math.round(t < 0.5 ? 7 + t * 20 : 17 + ((t - 0.5) / (CLOSE - 0.5)) * 4); // as the clock does it
    return `${((h + 11) % 12) + 1} ${h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : 'in the evening'}`;
  };
  const whoIs = (id) => (REG[id] || KEEPERS.find((k) => k.id === id)).name;
  // Use each job's original starting scale. Same skill, same daily rate,
  // whether a helper learned on the job or arrived with that skill.
  const payStart = { run: STF.pip, cook: STF.dot, clean: STF.mop, keep: STF.fern };
  function wageOf(s, level = S.staff[s.id] || s.skill) {
    const first = payStart[s.role];
    return Math.round(first.wage * 0.5 * 1.25 ** Math.max(0, level - first.skill) / 5) * 5;
  }
  function newDayToast() {
    if (S.dayIn === DAYS_PER_SEASON - 1) return toast(`${SEASONS[S.season].fest} tonight!`, 'icon:s-' + S.season);
    // The bedside lesson, visitor or appointment already gives this morning a focus.
    if (tableMorning() || mover() || (S.here.finlo && S.finlo > 0 && S.finlo < 3) ||
        stirs() || S.letter || contestOn() || eclDay()) return;
    toast(`${SEASONS[S.season].name} ${S.dayIn + 1}`, 'icon:' + (S.dayIn ? 'w-' + weather() : 's-' + S.season));
  }
  // the same without the pictures, for tests
  function nextDay() {
    Night.quit();
    takings();
    const turn = turnDay(); // a new season
    card();
    morning();
    dawn();
    if (turn) return newSeason();
    newDayToast();
  }
  // The first morning of a season: the whole cove in its new colours and one big word. A tap moves on.
  let afterSeason = null;
  function newSeason(then) {
    afterSeason = then;
    phase = 'season';
    walk = false;
    arrival = null;
    $('hud').hidden = $('nav').hidden = $('main').hidden = true;
    $('season').innerHTML = `<i data-i="icon:s-${S.season}:92"></i><b>${SEASONS[S.season].name}</b>`;
    icons($('season'));
    $('season').hidden = false;
    Sound.play('bell');
    $('season').insertAdjacentHTML('beforeend', '<button class="go">Tap to continue ›</button>');
    $('season').querySelector('button').onclick = seasonDone;
  }
  function seasonDone() {
    if (phase !== 'season') return;
    phase = 'morning';
    walk = true;
    $('season').hidden = true;
    $('hud').hidden = false;
    nav();
    const f = afterSeason;
    afterSeason = null;
    f?.();
  }
  // who sent it: a friend, good ones more often
  const sender = () => {
    const L = REGULARS.filter((r) => S.met[r.id]).flatMap((r) => Array(1 + (S.told[r.id] || 0)).fill(r));
    return (rnd(L.length ? L : [REG.pell])).id;
  };
  function parcel() {
    // odds are listed in data.js
    const gold = S.gold > 0,
      why = whyNext();
    gold ? S.gold-- : S.boxes--;
    if (why) S.why[+gold].shift();
    let r = Math.random() * 100,
      k = 'small';
    for (const x of PARCEL)
      if ((r -= x.p) <= 0) {
        k = x.k;
        break;
      }
    S.pity++;
    if (gold || S.pity >= 10) k = 'gold';
    if (k === 'gold') S.pity = 0;
    let out;
    const a = avg();
    const coins = (m, t, i) => {
      const base = Math.max(Math.round(a*m),(10+6*coveLevel())*(m===3?1:m===6?2:6));
      let n=base+Math.floor(Math.random()*Math.max(4,base*.12));
      if(n===S.lastParcelCoins)n++;
      S.lastParcelCoins=n;
      earn(n, true);
      return { i, t, s: `${num(n)} coins in your purse` };
    };
    if (k === 'find') out = giveFind();
    if (k === 'stuff') {
      const [m, n] = gainNeeded(5 + Math.round(coveLevel() * 0.4));
      out = { i: `icon:${m}:56`, t: 'A basket of ingredients', s: `${n} ${matName(m)}` };
    }
    out ||=
      k === 'gold'
        ? coins(24, 'Treasure!', 'icon:coin:64')
        : k === 'mid'
          ? coins(6, 'A purse!', 'icon:coin:56')
          : coins(3, 'A little purse', 'icon:coin:46');
    if (k === 'find' || k === 'stuff') out.from = sender(); // friends never send money
    out.why = why;
    Sound.play(k === 'gold' ? 'bell' : k === 'small' ? 'serve' : 'find');
    burst(innerWidth / 2, innerHeight * 0.5, '#ffd24d', k === 'gold' ? 50 : 12);
    hud();
    save();
    return out;
  }
  function giveFind() {
    const L = FINDS.filter((f) => f.s === (S.paintSeason ?? S.season) && !S.finds[f.id]);
    if (!L.length) return null;
    const f = rnd(L);
    S.finds[f.id] = 1;
    return { i: `find:${f.id}:64`, t: f.name, s: f.note };
  }

  /* ---------- goals ---------- */
  // the next thing to buy, in the order the cove level unlocks them
  function nextBuy() {
    const kits = nextKits();
    const L = [
      ...recipeOffers().filter(d => hasKit(d.id)).map((d) => ({ id: d.id, t: d.name, lv: d.lv, cost: d.cost, page: 'menu', i: `food:${d.id}` })),
      ...UPGRADES.filter((u) => !S.own[u.id] && !needs(u) && (!u.kit || kits.includes(u))).map((u) => ({ id: u.id, t: u.name, lv: u.lv, cost: u.cost, page: 'cafe', shop: isTable(u) ? 'work.tables' : u.kit ? 'work.stoves' : 'work.build', i: `icon:u-${u.id}` })),
      ...STAFF.filter((s) => !S.staff[s.id]).map((s) => ({ id: s.id, t: `Hire ${s.name}`, lv: s.lv, cost: s.cost, page: 'staff', i: `staff:${s.id}` })),
      ...Object.keys(TOOLS)
        .filter((id) => toolStep(id) && toolNext(id))
        .map((id) => ({ id, t: toolName(id, S.tool[id]), ...toolStep(id), page: TOOLS[id].shop || 'cafe', shop: { rod: 'bait.rods', bait: 'bait.worms' }[id] || 'work.tools', i: `icon:t-${id}` })),
      ...PETS.filter((p) => !S.pets[p.id]).map((p) => ({ id: p.id, t: `${p.name} the ${p.kind.toLowerCase()}`, lv: p.lv, cost: p.cost, page: 'pets', shop: 'cot1.pets', i: `pet:${p.id}` })),
    ];
    return L.filter((x) => shown2(x.page)).sort((a, b) => a.lv - b.lv)[0];
  }
  const nextStage = () => {
    const options = PROJECTS.filter(p => (S.town[p.id] || 0) < 3 && knows(p));
    const p = options.find(p=>open(p) && canPay(p.stages[S.town[p.id]||0])) || options[0];
    return p && { p, n: S.town[p.id] || 0, cost: p.stages[S.town[p.id] || 0] };
  };
  const JOB = { serve: 'tray', gather: 't-basket', perfect: 'ring', flow: 'flame' };
  // always three: a small job, the next thing to buy, a town project. { t: words, i: picture, v: 0..1, r: right-hand words, done, page }
  function goals() {
    const k = taskNow(),
      lvl = (lv, t, i) => ({ t, i, v: (S.xp / XP_TO[lv]) * 0.99, r: `Level ${lv}`, page: 'town' }),
      buy = (t, cost, page, i) => ({ t, i, v: canPay(cost) ? 1 : paid(cost), r: canPay(cost) ? 'Buy it!' : Math.floor(paid(cost) * 100) + '% saved', done: canPay(cost), page });
    const b = nextBuy(),
      s = nextStage();
    const c = contestOn();
    // the first days have one thing at a time, the same one the hand points at: who is outside, then the second table, then a recipe
    const early = S.total > 0 && S.total < 3 && phase !== 'open',
      t2 = early && S.here.burl && !S.own.table2 && UPGRADES.find((u) => u.id === 'table2'),
      first = t2 && { ...buy('Your second table', t2.cost, 'cafe', 'icon:u-table2'), now: 1, id: 'table2', shop: 'work.tables' };
    return [
      ...(early && phase === 'morning' && mover() === 'burl' ? [{ t: 'Somebody’s outside!', i: 'icon:house', r: 'Go outside', v: 0, now: 1, call: 1 }] : []),
      ...(first?.done ? [first] : []),
      ...(c ? [{ t: 'Fishing contest at the quay', i: 'icon:t-rod', r: c.mine ? `${c.mine} cm` : 'Today', v: Math.min(1, c.mine / c.R[0][1]), page: 'map', now: 1 }] : []),
      ...(S.pet && phase !== 'open' && !(fedNow() && sipNow()) ? [{ t: fedNow() ? `Water for ${pet().name}` : `Feed ${pet().name}`, i: 'pet:' + S.pet, r: fedNow() ? 'Water' : 'Feed', v: fedNow() || sipNow() ? .5 : 0, now: 1, tend: 1 }] : []),
      ...(S.letter ? [{ t: `Letter for ${(REG[S.letter.to] || KEEPERS.find((k) => k.id === S.letter.to))?.name}`, i: 'gift:letter', r: 'Go!', v: 0, now: 1, page: 'map' }] : []),
      ...(Study.done(S.study) ? [{ t: 'Something’s under the lid', i: 'icon:tray', r: 'Ready', v: 1, now: 1, page: 'menu' }] : []),
      ...(first && !first.done ? [first] : []),
      ...(eclDay() && clock < NOON * DAY_LEN ? [{ t: 'Eclipse', i: 'icon:eclipse', r: 'Noon', v: 0, now: 1, page: 'set' }] : []),
      ...(stirs() ? [{ t: 'Something stirs in the bay', i: 'icon:shell', r: 'Beach', v: 0, now: 1, page: 'map', beach: true }] : []),
      ...(gigOn() ? [{ t: 'Rory’s concert', i: 'folk:rory', r: 'Stage', v: 0, now: 1, page: 'map' }] : []),
      ...(Gran.at ? [{ t: 'Uncle Zak’s recipe', i: 'folk:gran', r: 'Go!', v: 0, now: 1, page: 'map' }] : []),
      ...(S.finlo === 2 && S.here.finlo ? [{ t: 'Meet Finlo by the quay', i: 'folk:finlo', r: 'Quay', v: 0, now: 1, page: 'map' }] : []),
      { t: k.id === 'gather' ? 'Gather nearby' : k.id === 'flow' ? '“Just right” in a row' : TASKS.find((x) => x.id === k.id).t, job: k.id, target: k.n, gather: k.id === 'gather', achieved: k.firstDone, i: k.id === 'special' && plated() ? `food:${S.special}` : `icon:${JOB[k.id] || 'star'}`, v: k.v / k.n, r: `${k.v}/${k.n}` },
      ...((!b && masteryGoal().v >= 1) || (first && b?.id === 'table2') ? [] : [!b ? masteryGoal() : open(b) ? { ...buy(b.t, b.cost, b.page, b.i), shop: b.shop, id: b.id } : lvl(b.lv, b.t, b.i)]), // done is done
      ...(!s && !b && coveLevel() === LEVEL_MAX ? [] : [!s ? (coveLevel() < LEVEL_MAX ? lvl(LEVEL_MAX, 'A cove in full bloom', 'icon:s-2') : masteryGoal()) : open(s.p) ? { ...buy(`${s.p.name} · build ${s.n + 1}/3`, s.cost, 'town', `icon:p-${s.p.id}`), id: s.p.id } : lvl(s.p.lv, s.p.name, `icon:p-${s.p.id}`)]), // the same line never twice
    ];
  }
  function masteryGoal() {
    const n = DISHES.reduce((a, d) => a + stars(d.id), 0);
    return { t: 'Five stars for every dish', i: 'icon:star', v: n / (DISHES.length * 5), r: `${n}/${DISHES.length * 5}`, page: 'menu' };
  }
  // the thing a goal sent you to buy: the next paper that has it opens right there, with a ring round it
  let sought = null;
  const seek = (id) => (sought = id ? { id, t: performance.now() } : null);
  function showSought(m) {
    if (!sought) return;
    const b = performance.now() - sought.t < 3000 && [...m.querySelectorAll('button.buy')].find((b) => Object.values(b.dataset)[0] === sought.id);
    if (!b) return;
    sought = null;
    const t = b.closest('.tile') || b,
      q = t.getBoundingClientRect(),
      r = m.getBoundingClientRect();
    t.classList.add('sought');
    if (q.bottom > r.bottom - 8 || q.top < r.top)
      m.scrollTop += Math.max(b.getBoundingClientRect().bottom - r.bottom + 12, q.top - r.top - (r.height - q.height) / 2);
  }
  // A gathering goal leads to one real pickup. Don't spend a keepsake
  // or send the player on a long detour because of a nearby fence.
  function gatherNearby() {
    const y = Town.you, supplies = l => l.on && l.kind !== 'keep';
    if (phase === 'morning' && $('card').querySelector('#stroll')) stroll();
    if (!canWalk() || (Fish.on && !Fish.free)) return toast('Gather fruit and shells on a walk around town.', 'icon:fruit');
    if (!Town.loot.some(supplies)) return toast('All gathered for today. More tomorrow!', 'icon:fruit');
    if (inside(y.x)) {
      const outside = () => {
        if (Doors.busy) return later(.1, outside);
        if (!inside(y.x) && canWalk() && !dest && !joy && !homing) gatherNearby();
      };
      return doorway(0, Nest.here(y.x) ? 'home' : Shops.id, outside);
    }
    const options = Town.loot.filter(supplies).map(l => ({
      l, d: Math.hypot(l.x - y.x, l.z - y.z) + (l.r === 1 ? 0 : 2)
    })).sort((a,b) => a.d - b.d);
    let target = null, cost = Infinity;
    for (const {l,d} of options) {
      if (d >= cost) break;
      const pts = routePast(y, l.x, l.z), end = pts[pts.length - 1];
      if (!end || Math.hypot(end[0] - l.x, end[1] - l.z) > l.r + .3) continue;
      let x = y.x, z = y.z, length = l.r === 1 ? 0 : 2;
      for (const [u,v] of pts) {
        length += Math.hypot(u-x, v-z);
        x = u; z = v;
      }
      length += Math.hypot(x-l.x, z-l.z);
      if (length < cost) { target = l; cost = length; }
    }
    if (!target) return toast('Look for fruit along the paths and shells on the beach.', 'icon:fruit');
    reach(target.x, target.z, target.r > 1 ? target.r : .4, () => Town.use(target));
  }
  // the one goal on the strip: something ready to buy, otherwise the job at hand
  const goalNow = () => {
    const L = goals();
    if (phase !== 'open' && S.here.finlo && S.finlo === 2 && wanted().some(b => b.r.id === 'finlo')) return L.find(o => o.i === 'folk:finlo') || L[0];
    return (phase !== 'open' && (L.find((o) => o.now) || L.find((o) => o.done))) || L.find((o) => !o.now);
  };
  for (const id of ['goal', 'purse', 'dayBtn'])
    $(id).onclick = () => {
      if (talkOn || ['fest', 'arrive', 'season', 'me'].includes(phase)) return;
      Sound.play('tap');
      const o = goalNow();
      if (id === 'goal' && o.i === 'folk:finlo' && S.finlo === 2 && canWalk()) {
        const q = faces().find(q => q.id === 'finlo');
        if (q) return meet(q);
      }
      if (id === 'goal' && o.beach && canWalk()) {
        const shore = faces().find(q => q.id === 'wake');
        if (shore) return meet(shore);
      }
      if (id === 'goal' && o.gather) return gatherNearby();
      if (id === 'goal' && o.tend && o.now) return tend();
      if (id === 'goal' && o.call) return void (canWalk() && !homing && (Nest.here(Town.you.x) ? doorway(0, 'home') : inside(Town.you.x) ? goOut() : caller()));
      if (id === 'goal') seek(o.done && o.id);
      if (id === 'goal' && o.done && o.shop) {
        // Leave the special chosen, without opening or taking anything from the bag.
        if (phase === 'morning' && $('card').querySelector('#stroll')) stroll();
        if (canWalk()) return goShop(o.shop);
      }
      sheet(id === 'dayBtn' ? 'set' : id === 'goal' && (o.done || o.now) && o.page ? o.page : 'goals'); // something ready to buy: straight to it
    };

  /* ---------- interface ---------- */
  function icons(root) {
    root.querySelectorAll('i[data-i]').forEach((e) => {
      const [k, id, z, x] = e.dataset.i.split(':');
      const c = icon(k, id, +z, x);
      if (e.className) c.className = e.className;
      e.replaceWith(c);
    });
  }
  function card(h) {
    const c = $('card');
    c.hidden = !h;
    syncBehind();
    c.className = '';
    if (!h) c.innerHTML = '';
    else {
      $('act').hidden = $('catch').hidden = true;
      const s = c.scrollTop;
      const fresh = !c.firstChild;
      c.innerHTML = h;
      icons(c);
      if (fresh) cardAt = performance.now(); // counted from when it can be seen: drawing its picture takes a slow phone a while
      c.scrollTop = s;
    }
  }
  // a card that has just come up is not yet read: quick taps meant for what was there before do not close it
  let cardAt = 0;
  $('card').addEventListener('click', (e) => !atOnce && performance.now() - cardAt < 450 && e.stopImmediatePropagation(), true);
  let hintFn = null;
  // What the hand teaches, in the order of the first day. At most five words each.
  const around = (b, up) => {
      const [x, y, f] = World.project(b.x, (b.y || 0) + up, b.z);
      return f === false ? null : [x, y];
    },
    free = () => canWalk() && !bench && $('catch').hidden, // a treasure has the screen to itself
    lie = () => {
      const y = Town.you;
      let best = null,
        d = 15;
      for (const l of Town.loot) {
        if (!l.on || l.r !== 1) continue;
        let q = Math.hypot(l.x - y.x, l.z - y.z);
        if (q >= d) continue;
        const p = around(l, 0.2); // what you can see comes before what lies out of the picture
        if (!p || p[0] < 34 || p[0] > World.w - 60 || p[1] < 118 || p[1] > World.h - (World.h < 480 ? 110 : 190) || World.hitHouse(p[0],p[1],0)) continue;
        if (q < d) (d = q), (best = l);
      }
      return best;
    },
    // somebody to greet, close enough to see
    pal = () =>
      Town.pals.find((b) => {
        if (!b.r || S.chatted.includes(b.r.id) || Math.hypot(b.x - Town.you.x, b.z - Town.you.z) > 13) return false;
        const p = around(b, 1.2);
        return p && p[0] > 24 && p[0] < World.w - 40 && p[1] > 120 && p[1] < World.h - 200;
      }),
    first = (st) => folk.find((c) => st.includes(c.st)),
    bagged = () => Object.values(S.bag).reduce((a, b) => a + b, 0),
    bought = () => Object.keys(S.dish).length > 2 || Object.keys(S.own).length > 2 || Object.keys(S.staff).length > 0 || S.tool.basket + S.tool.axe + S.tool.rod > 2 || Object.keys(S.pets).length > 0,
    bub = (c) => c && tags.get('c' + c.id);
  // the big moment of each thing on the counter, in the words of the hand
  const TURN = { kettle: 'Pour it!', jar: 'Pop the lid!', toaster: 'Pop it up!', stove: 'Time to flip!', oven: 'Open the oven!', blender: 'Pour it!', icer: 'Catch it!', coffee: 'Paint the foam!' },
    cueing = () => pans.find((p) => p && panState(p) === 'cue'),
    cooked = () => pans.find((p) => p && p.t >= p.len); // golden, or already too long on the heat
  Guide.init(
    [
      { id: 'walk', text: 'Tap to walk', when: () => free() && !S.total && phase === 'morning', at: () => { const p = around({ x: -2.5, y: World.y(-2.5, 6.4), z: 6.4 }, 0); return p && p[0] > 60 && p[1] < innerHeight - 60 ? p : null; } /* bare lane beside the fountain, once the camera is there */, done: () => phase === 'morning' && Town.you?.far > 1.6 },
      { id: 'pick', text: 'Tap to pick up', when: () => free() && !S.total && phase === 'morning' && lie(), at: () => around(lie(), 0.2), secs: 12, done: () => bagged() > 0 },
      { id: 'open', text: 'Open your cafe', when: () => free() && !S.total && phase === 'morning' && (S.hints.pick || (S.hints.walk && !lie())), at: () => $('main'), done: () => phase === 'open' },
      { id: 'cook', side: 1, text: 'Tap to cook', when: () => phase === 'open' && first(['order']) && !jobs.length && !pans.some(Boolean), at: () => bub(first(['order'])), done: () => S.served > 0 },
      { id: 'flip', side: 1, low: 1, text: () => (cueing() ? TURN[kitOf(cueing().dish)] : 'Wait...'), mode: () => (cueing() ? 'tap' : 'wait'), when: () => phase === 'open' && pans.some((p) => p && !p.turned && p.t < p.len), at: () => dial(pans.indexOf(cueing() || pans.find((p) => p && !p.turned && p.t < p.len))), done: () => S.served > 0 || pans.some((p) => p?.turned) },
      { id: 'gold', side: 1, low: 1, text: () => (!cooked() ? 'Wait for gold' : panState(cooked()) === 'gold' ? 'Pick it up' : panState(cooked()) === 'burnt' ? 'Clear the pan' : 'Take it off!'), mode: () => (cooked() ? 'tap' : 'wait'), when: () => phase === 'open' && pans.some(Boolean) && !held.length, at: () => dial(pans.indexOf(cooked() || pans.find(Boolean))), done: () => S.served > 0 || held.length > 0 },
      { id: 'carry', side: 1, text: 'Tap to serve', when: () => phase === 'open' && (held.length || ready.length) && first(['cook', 'order']), at: () => bub(folk.find(c => fits(c) || ready.some(p => p.c === c))), done: () => S.served > 0 },
      { id: 'bin', text: 'The bin is full!', when: () => phase === 'open' && binFull() && !Town.has('clean') && !bagBy, at: () => tags.get('bin'), done: () => S.scrubbed > BIN_FULL && S.bin < 2 },
      { id: 'scrub', side: 1, avoid: () => around(Town.you, 1.25), text: 'Tap to clean', when: () => phase === 'open' && soil.length && !Town.has('clean') && !Bubbles.list.some(b => b.kind === 'paid' && !b.dead), at: () => tags.get('d' + soil.find(q => q.px !== undefined)?.id), done: () => S.scrubbed > 0 },
      { id: 'read', text: 'Quiet? Read your recipe', secs: 8, when: () => phase === 'open' && S.total > 0 && Study.readable(S.study) && !run.shut && !jobs.length && !held.length && !soil.length && !pans.some(Boolean) && !first(['order', 'cook', 'talk']), at: () => World.project(Room.OX + Study.AT[0], Study.AT[1] + 0.9, Study.AT[2]), done: () => S.study?.read > 0 },
      { id: 'chat', text: 'Say hi!', secs: 8, when: () => phase === 'open' && S.total >= 2 && S.hints.gold && !first(['order', 'cook', 'talk']) && first(['eat'])?.t < Service.STAY - 1.5, at: () => around(first(['eat']).b, 1.1), done: () => S.hints.chat },
      { id: 'out', text: 'Somebody’s outside!', when: () => free() && phase === 'morning' && S.total > 0 && mover() === 'burl' && Nest.here(Town.you.x), at: () => (near?.word === 'Go out' ? $('act') : World.project(Nest.OX, 0.3, Nest.D - 0.2)), done: () => !!S.here.burl },
      { id: 'finloDoor', text: 'Open for Finlo', when: () => S.here.finlo && S.finlo === 1 && free() && phase === 'morning' && !reader.open, at: () => $('main'), done: () => S.finlo > 1 || (S.finlo === 1 && phase === 'open'), secs: 20 },
      { id: 'finloMeal', text: 'Cook for Finlo', when: () => S.finlo === 1 && phase === 'open' && !held.length && !jobs.length && folk.some(c => c.who === 'finlo' && c.st === 'order'), at: () => bub(folk.find(c => c.who === 'finlo' && c.st === 'order')), done: () => S.finlo > 1, secs: 12 },
      { id: 'finloQuay', text: 'Meet Finlo to fish', when: () => S.finlo === 2 && S.here.finlo && free() && !reader.open && !dest && goalNow().i === 'folk:finlo', at: () => $('goal'), done: () => S.finlo > 2 || (S.finlo === 2 && Fish.on), secs: 30 },
      { id: 'shop', text: 'Burl’s workshop', when: () => free() && S.here.burl && S.total > 0 && !S.own.table2 && canPay(UPGRADES[0].cost) && !inside(Town.you.x), at: () => (near?.word === 'Workshop' ? $('act') : around({ x: World.PLACES.work[0], z: World.PLACES.work[1] + 1.6, y: World.y(World.PLACES.work[0], World.PLACES.work[1] + 2) }, 1) || [innerWidth / 2, innerHeight + 300]) /* behind you */, secs: 40, done: () => !!S.own.table2 },
      { id: 'stand', text: '', when: () => free() && !sheetOn && !S.own.table2 && canPay(UPGRADES[0].cost) && Shops.here(Town.you.x) && Shops.id === 'work', at: () => { const s = Shops.stands.find((s) => s.id === 'tables'); return World.project(Shops.OX + s.x, 0.8, s.z); }, done: () => sheetOn && page === 'shelf' },
      { id: 'table', text: 'Your second table', when: () => sheetOn && !quote && $('sheet').querySelector('[data-up=table2]:not(.no)'), at: () => $('sheet').querySelector('[data-up=table2]'), done: () => !!S.own.table2 },
      { id: 'again', text: 'Open your cafe', when: () => free() && S.total === 1 && phase === 'morning' && S.own.table2, at: () => $('main'), done: () => phase === 'open' && S.total > 0 },
      { id: 'bed', text: 'Time for bed', when: () => free() && phase === 'evening' && !S.total, at: () => $('main'), done: () => !!Night.on || S.total > 0 },
      { id: 'buy', text: () => (sheetOn ? '' : 'Something new!'), when: () => !quote && (free() || sheetOn) && phase !== 'open' && S.total >= 2 && S.own.table2 && goalNow().done && (sheetOn || !$('toast').classList.contains('on')) && (!sheetOn || $('sheet').querySelector('main .buy:not(.no)')), at: () => (sheetOn ? $('sheet').querySelector('main .buy:not(.no)') : $('goal')), done: bought },
      { id: 'meet', text: 'Say hello', secs: 14, when: () => free() && S.total >= 2 && pal(), at: () => around(pal(), 1.2), done: () => S.chatted.length > 0 },
      { id: 'tree', text: 'Tap to shake', secs: 8, when: () => free() && S.total >= 2 && near?.word === 'Shake', at: () => $('act') },
      { id: 'log', text: 'Tap to chop', secs: 8, when: () => free() && S.total >= 1 && near?.word === 'Chop', at: () => $('act') },
    ],
    $('guide'),
    // under a card, a talk or somebody's words there is nothing to point at; over a page only what is on that page
    (a) => talkOn || !$('card').hidden || Fish.on || (sheetOn && !(a.nodeType && $('sheet').contains(a))) || (phase !== 'open' && !sheetOn && !inside(Town.you.x) && Bubbles.list.some((b) => b.kind === 'say')),
    // while the cafe is open: what somebody says, and what they pay, stays readable
    () => {
      if (phase !== 'open') return [];
      const clear = Bubbles.list.filter((b) => b.on && (b.kind === 'say' || b.kind === 'paid')).map((b) => b.i.getBoundingClientRect());
      if ($('toast').classList.contains('on')) clear.push($('toast').getBoundingClientRect());
      return clear;
    },
  );
  function hint(h, fn) {
    const e = $('hint');
    e.hidden = !h;
    hintFn = fn || null;
    e.className = fn ? 'cap' : '';
    if (h) e.innerHTML = h;
  }
  $('hint').onclick = () => hintFn?.();
  let toastT;
  // One thing at a time: news waits until the last news has been read, and until a treasure has had its moment. An answer to a tap (now, or without a picture) never waits.
  let toastAt = -1e4,
    toastFor = 0, // ms this one needs to be read
    news = [],
    newsT = 0,
    atOnce = location.hash === '#test'; // tests look at a message right away
  // Use the space above a page for a message. Only reduce the page if the
  // message genuinely needs it (landscape, a long name, larger text).
  function fitPageNotice() {
    const pane = $('sheet'), card = pane.firstElementChild, note = $('toast');
    if (!card || pane.hidden || !note.classList.contains('on')) return;
    pane.classList.remove('roomForNotice');
    const box = card.getBoundingClientRect(), rect = note.getBoundingClientRect(),
      zoom = box.width / card.offsetWidth || 1,
      y = parseFloat(getComputedStyle(note).top) * (rect.width / note.offsetWidth || 1),
      top = Math.ceil(y + rect.height + 7),
      gap = (pane.clientHeight - box.height) / (getComputedStyle(pane).alignItems === 'center' ? 2 : 1);
    if (gap >= top) return;
    pane.style.setProperty('--noticeLimit', Math.floor((pane.clientHeight - top) / zoom) + 'px');
    pane.classList.add('roomForNotice');
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitPageNotice).observe($('toast'));
  addEventListener('resize', fitPageNotice);
  function clearToast() {
    clearTimeout(toastT);
    const e = $('toast');
    e.classList.remove('on', 'rankUp');
    delete e.dataset.placing;
    toastAt = -1e4;
    toastFor = 0;
  }
  function nextNews() {
    clearTimeout(newsT);
    if (!news.length) return;
    if (quote || phase === 'me' || phase === 'decor' || Bond.on?.k === 'sit' || Tides.on || $('card').className === 'tide-note') return void (newsT = setTimeout(nextNews, 500)); // leave the mirror and time together clear
    const wait = Math.max(toastFor - (performance.now() - toastAt), $('memo').hidden && ($('catch').hidden || $('catch').className !== 'new') ? 0 : 500); // a friend's note is read first, too
    if (wait > 0) return void (newsT = setTimeout(nextNews, wait));
    toast(...news.shift());
    nextNews();
  }
  function toast(s, i, now, rank) {
    const e = $('toast');
    if (i && !now && ((phase === 'decor' && !sheetOn) || Tides.on || $('card').className === 'tide-note' || (!atOnce && (quote || Bond.on?.k === 'sit' || performance.now() - toastAt < toastFor || !$('memo').hidden || (!$('catch').hidden && $('catch').className === 'new'))))) {
      if (!news.some((n) => n[0] === s)) news.push([s, i, now, rank]);
      const routine = news.findIndex(n => !n[3]);
      if (news.length > 3 && routine >= 0) news.splice(routine, 1);
      return nextNews();
    }
    if (!rank && e.classList.contains('rankUp') && performance.now() - toastAt < toastFor && phase === 'open') {
      if (!news.some(n => n[0] === s) && news.length < 3) news.push([s, i]);
      return nextNews();
    }
    e.classList.toggle('rankUp', !!rank);
    delete e.dataset.placing;
    toastAt = performance.now();
    e.innerHTML = (i ? `<i data-i="${i}:34"></i>` : '') + `<span>${esc(s)}</span>`;
    if (rank) {
      const row = Array.from({length:5}, (_,j) => `<b class="${j===rank-1?'earned':j<rank?'gold':''}">★</b>`).join('');
      e.innerHTML = `<i data-i="${i}:52"></i><span>${esc(s)}<strong aria-label="${rank} of 5 stars">${row}</strong></span>`;
    }
    icons(e);
    e.classList.add('on');
    fitPageNotice();
    clearTimeout(toastT);
    toastFor = rank ? 3400 : Math.max(2600, READ(s) * 850);
    toastT = setTimeout(() => e.classList.remove('on'), toastFor + 700);
  }
  $('coins').append(icon('icon', 'coin', 26), document.createElement('span'));
  $('till').append(icon('icon', 'tray', 20), document.createElement('span'));
  // the clock: a wheel with the sun on one side and the moon on the other turns behind a little window. The day starts at 7 in the morning; the cafe closes at 9.
  const cloudFace = `<svg class="clockCloud" viewBox="0 0 48 36" aria-hidden="true">
    <path fill="#f6fcff" stroke="#6085a3" stroke-width="1.15" d="M14 19a5.8 5.8 0 0 1 1-11.5A9 9 0 0 1 32 9a5 5 0 1 1 1 10Z"/>
    <path d="M19 11.5v1.2m9-1.2v1.2m-6 1.5q1.5 2 3 0" stroke="#496682" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <path class="drops" d="M18 21l-1.4 3M25 21l-1.5 3.6M32 21l-1 2.4" stroke="#23528b" stroke-linecap="round" stroke-width="2.1"/>
    <path class="flakes" d="M16 22h5m-2.5-2.5v5M26 23h5m-2.5-2.5v5" stroke="#fff" stroke-linecap="round" stroke-width="1.8"/>
  </svg>`;
  const CLOCK = `<i class="sky"><u></u><s><svg viewBox="-50 -50 100 100"><g class="sun"><path d="M0-45l4 8h-8zM11-41l0 8-7-4zM-11-41l7 4-7 4z"/><circle cy="-31" r="9"/><path class="f" d="M-3.5-32v1.6M3.5-32v1.6M-2.6-28.2q2.6 2.4 5.2 0"/></g><g class="moon" transform="rotate(180)"><path d="M4-40a10 10 0 1 0 5 13 8 8 0 0 1-5-13z"/><path class="f" d="M-3-31q1.4 1.2 2.6 0M-2.4-26.6q1.6 1.2 3.2 0"/></g></svg></s>${cloudFace}<svg class="sea" viewBox="0 0 84 14" preserveAspectRatio="none"><path d="M0 6q7-5 14 0t14 0 14 0 14 0 14 0 14 0V14H0z"/></svg></i><b><span></span></b>`,
    DUSK = [[0, '#ffd9a8'], [0.08, '#a9e0ee'], [0.42, '#8fd3ee'], [0.54, '#ffc48a'], [0.62, '#c98bb0'], [0.7, '#4c5599'], [1, '#2a3270']];
  let clockWas = -1;
  function tellTime() {
    const t = clamp(clock / DAY_LEN, 0, 1),
      m = Math.floor(Tides.hour(t) * 6) * 10,
      d = $('dayBtn');
    if (!d.firstChild) return;
    const wt = S.paintSeason != null ? 'sun' : weather();
    const key = m + (S.dayIn + 1) * 1440;
    if (key === clockWas && d.dataset.weather === wt) return;
    clockWas = key;
    d.dataset.weather = wt;
    const h = Math.floor(m / 60),
      i = Math.max(1, DUSK.findIndex((q) => q[0] >= t)),
      [a, x] = DUSK[i - 1],
      [b, y] = DUSK[i],
      say = `${((h + 11) % 12) + 1}:${('0' + (m % 60)).slice(-2)} ${h < 12 ? 'am' : 'pm'}`;
    d.style.setProperty('--turn', `${((t - 0.3) * 270).toFixed(1)}deg`);
    const skyTone = mixc(x, y, (t - a) / (b - a));
    if (wt === 'rain' || wt === 'snow') skyTone.lerp(mixc(wt === 'rain' ? '#87a5ba' : '#91afcd', '#374575', smooth(0.53, 0.72, t)), 0.86);
    else if (wt === 'hot') skyTone.lerp(col('#ffe391'), 0.31 * (1 - smooth(0.4, 0.6, t)));
    d.style.setProperty('--sky', '#' + skyTone.getHexString());
    d.style.setProperty('--stars', smooth(0.6, 0.72, t).toFixed(2));
    d.querySelector('span').textContent = say;
    d.setAttribute('aria-label', `${say}, ${WEATHER[wt].name}, ${SEASONS[S.paintSeason ?? S.season].name}, day ${S.dayIn + 1}. Calendar`);
  }
  let goalWas = '';
  function hud() {
    const k = [S.coins, S.till, S.xp | 0, S.season, S.dayIn, S.year, S.paintSeason, S.special, phase, ...Object.values(S.bag), S.task.cafe?.v, S.task.town?.v, !!S.served, !!S.scrubbed, S.finlo, S.letter?.to, S.study?.id, ...[S.own, S.dish, S.pets, S.staff, S.town, S.tool].map((o) => Object.values(o).join('')), Gran.at, Study.done(S.study), S.contest?.mine, S.pet, fedNow(), sipNow(), Fish.on, gigOn(), eclDay() && clock < NOON * DAY_LEN].join(); // and all that can put a goal on the strip
    tellTime();
    if (k === hudWas) return;
    hudWas = k;
    document.body.classList.toggle('serving', phase === 'open');
    document.body.classList.toggle('learning', !!firstLesson());
    $('coins').lastChild.textContent = phase === 'open' ? 'Till ' + num(S.till) : num(S.coins);
    const pending = Math.max(0, S.till - (S.paidTill || 0));
    $('till').hidden = !pending || !['morning', 'evening'].includes(phase);
    $('till').lastChild.textContent = 'Till ' + num(pending);
    $('till').title = 'Moves to your purse at bedtime, after wages.';
    $('level').textContent = coveLevel();
    $('level').style.setProperty('--p', levelPart() * 100 + '%');
    $('purse').setAttribute('aria-label', `Cove level ${coveLevel()}, ${num(S.coins)} Cove Coin${S.coins === 1 ? '' : 's'} in your purse, ${num(S.till)} in today’s till`);
    const se = S.paintSeason ?? S.season,
      d = $('dayBtn');
    if (d.dataset.s !== '' + se) {
      d.dataset.s = se;
      d.innerHTML = CLOCK;
      d.lastChild.prepend(icon('icon', 's-' + se, 20));
      clockWas = -1;
    }
    const o = goalNow(),
      e = $('goal'),
      q = o.i + o.r + o.v;
    // One pickup opens the cafe. Don't imply six are required. Bring
    // back the optional goal after cleaning, or if they keep gathering.
    const wasHidden = e.hidden;
    e.hidden = Fish.on || (tableMorning() && (!o.now || o.call || (o.id === 'table2' && o.done))) ||
      !S.total && !S.hints.all && !S.scrubbed && (phase === 'open'
      ? S.served < 2 : !S.served && !S.task.town?.i && !(S.task.town?.v >= 2));
    if (q === goalWas) return;
    if (!e.hidden && !wasHidden && goalWas && !calm) {
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
    }
    goalWas = q;
    e.classList.toggle('done', !!(o.done || o.achieved));
    e.setAttribute('aria-label', `${o.t}, ${o.r}`);
    if (e.dataset.i !== o.i) {
      e.dataset.i = o.i;
      e.innerHTML = `<i data-i="${o.i}:32"></i><span></span><b><u></u></b>`;
      icons(e);
    }
    const word = o.done ? (o.page === 'menu' ? ({ tea: 'Tea', shell: 'Cakes', toast: 'Toast' })[o.id] || 'Dish' :
      o.shop === 'work.tables' ? 'Table' : o.shop === 'work.stoves' ? (/^toaster/.test(o.id) ? 'Toast' : 'Kit') :
      o.page === 'staff' ? 'Hire' : o.page === 'town' || o.shop === 'work.build' ? 'Build' : o.page === 'pets' ? 'Pets' : 'Shop') : o.r;
    e.querySelector('span').textContent = word;
    e.querySelector('u').style.width = clamp(o.v, 0, 1) * 100 + '%';
  }
  function showFlow(row = 0) {
    // five lights to the next happy rush
    const e = $('flow'),
      n = row ? ((row - 1) % 5) + 1 : 0;
    e.hidden = !S.total || row < 2;
    e.setAttribute('aria-label', `${row} just right in a row`);
    e.innerHTML = `<i data-i="icon:flame:28"></i>${[1, 2, 3, 4, 5].map((i) => `<b class="${i <= n ? 'on' : ''}${i === n ? ' new' : ''}"></b>`).join('')}`;
    icons(e);
  }
  // the bag: four pages and nothing else, each from the day it is of use. Recipes and staff belong to the Cafe button.
  function almanac(i) {
    // On festival night the save can already point to tomorrow.
    const se = S.paintSeason ?? S.season,
      now = S.paintSeason == null ? S.dayIn : (S.dayIn || DAYS_PER_SEASON) - 1,
      season = SEASONS[se], day = i ?? now,
      fest = day === DAYS_PER_SEASON - 1,
      fishing = day === CONTEST_DAY && S.finlo > 2,
      concert = gigDay(day), eclipse = Eclipse.day(se, day),
      sky = day >= now && day < now + 7 ? WEATHER_BY_SEASON[se][day] : null,
      events = [fest && season.fest+' party', fishing && 'Fishing contest', concert && 'Concert night', eclipse && 'Solar eclipse at noon'].filter(Boolean),
      pic = fest ? 'star' : fishing ? 'fish' : eclipse ? 'eclipse' : concert ? 'emo-note' : sky && 'w-' + sky,
      headline = [season.name + ' ' + (day + 1), day === now && 'Today', ...events].filter(Boolean).join(' · '),
      plan = day < now ? '' : [fest && 'Join the celebration after closing.', fishing && 'Cast a line at the quay. Your longest catch counts.', concert && 'Visit the garden stage in the evening.', eclipse && 'Watch the sky outside.'].filter(Boolean).join(' '),
      detail = (sky ? WEATHER[sky].name + '. ' + WEATHER[sky].tip + ' ' : '') + (plan || (sky ? '' : day < now ? 'Earlier this season' : 'The forecast covers the next seven days.')),
      note = '<b>' + headline + '</b><small>' + detail + '</small>';
    return { se, now, day, season, fest, events, pic, headline, note };
  }

  const BAG = [['map', 'Map', 'icon:map'], ['town', 'Projects', 'icon:t-axe'], ['pals', 'Friends', 'icon:emo-heart'], ['set', 'Calendar', 'icon:cal']],
    // everything else is where it belongs: at your cafe's door, and in your house
    inBagNow = () => BAG.filter(([k]) => S.vet || k === 'map' || (k === 'town' ? coveLevel() > 3 : S.total > 0)),
    staffUp = () => !!S.vet || coveLevel() > 4 || Object.keys(S.staff).length > 0,
    ROOMS = [{ menu: 'Recipes', staff: 'Staff' }, { cafe: 'Look', decor: 'Decor' }, { home: 'Home', pets: 'Pets', petshop: 'Pet things', finds: 'Finds' }];
  // a shop's page is there once its keeper lives in town; stopUp: does this place stand yet?
  const SHOP = { cafe: 'burl', wear: 'mabel', decor: 'swatch', petshop: 'nutmeg', pets: 'nutmeg', salon: 'curtis', bank: 'penny', gifts: 'truffle' },
    shown2 = (page) => (page === 'bait' ? S.finlo > 2 : !SHOP[page] || !!S.here[SHOP[page]] || !!S.vet),
    stopUp = (s) => (!s.up || s.up()) && shown2(s.page) && (!World.homes[s.id] || !!World.homes[s.id].on);
  let lastCafe = 'menu';
  $('nav').innerHTML = '<button id="menuBtn" aria-label="Map and menu"><i data-i="icon:map:44"></i></button>';
  icons($('nav'));
  $('menuBtn').onclick = () => {
    Sound.start();
    Sound.play('tap');
    sheet('map');
  };
  // in the evening the big button is for bed; the pages of the cafe stay one tap away beside it
  $('cafeBtn').onclick = () => {
    if (serviceCard()) return;
    Sound.play('tap');
    if (bench) stand();
    sheet(Study.done(S.study) && navDot.menu ? 'menu' : lastCafe);
  };
  const giftDue = () => S.gift.last !== today();
  let navDot = {},
    payable = {};
  const OWN = ['menu', 'staff', 'town'], // these are paid for on their own page; all the rest is waiting in a shop, and the map says which
    seen = (L) => L.forEach((id) => (S.saw[id] = 1));
  function nav() {
    const kits = nextKits();
    // what could be paid for on every page; a dot stands only for things you have not looked at yet
    const can = (x) => open(x) && canPay(x.cost),
      tools = (shop) => Object.keys(TOOLS).filter((id) => !TOOLS[id].shop === !shop && toolStep(id) && toolNext(id) && can(toolStep(id))),
      ids = (L) => L.map((x) => x.id);
    payable = {
      menu: S.study ? (Study.done(S.study) ? ['study' + S.study.at] : []) : ids(recipeOffers().filter(d => can(d) && hasKit(d.id))),
      cafe: [...ids(UPGRADES.filter((u) => !S.own[u.id] && can(u) && !needs(u) && (!u.kit || kits.includes(u)))), ...tools()],
      bait: tools(1),
      decor: ids(DECOR.filter((d) => !S.things[d.id] && can(d) && !d.of)), // a second one is no news
      pets: ids(PETS.filter((p) => !S.pets[p.id] && can(p))),
      staff: ids(STAFF.filter((q) => !S.staff[q.id] && can(q))),
      wear: ids(CLOTHES.filter((c) => !S.clothes[c.id] && !c.story && can(c))),
      town: ids(PROJECTS.filter((p) => (S.town[p.id] || 0) < 3 && open(p) && canPay(p.stages[S.town[p.id] || 0]))),
    };
    const dot = { today: giftDue() || S.boxes + S.gold > 0 };
    for (const k in payable) dot[k] = payable[k].some((id) => !S.saw[id]);
    for (const k in dot) if (!shown2(k)) dot[k] = false;
    navDot = dot;
    $('nav').hidden = !walk || phase === 'decor' || !!bench || !!Care.game.on || !!Bond.on || Stars.on || phase === 'me' || phase === 'arrive' || (Fish.on && Fish.state !== 'ready' && Fish.state !== 'show') || phase === 'title' || phase === 'fest' || !$('card').hidden;
    // Browsing notices live on the relevant tabs and map pins. Reserve
    // the service shortcut for a finished recipe that hasn't been opened.
    const m = $('main'),
      late = phase === 'evening' || (phase === 'morning' && !canReopen()),
      word = late ? tonight() : firstLesson() ? 'Back' : phase === 'open' ? (run?.closing && !run.last ? 'Stay open' : 'Close') : 'Cafe',
      ready = !tableMorning() && dot.menu && Study.done(S.study);
    $('cafeBtn').hidden = word === 'Cafe' || serviceCard();
    $('cafeBtn').classList.toggle('corner', phase === 'open');
    $('cafeBtn').classList.toggle('dot', !!ready);
    $('cafeBtn').setAttribute('aria-label', ready ? 'Your recipe is ready' : 'Café menu');
    m.hidden = Eclipse.on ? true : phase === 'open' ? !!run.last || !!run.shut || serviceCard() : $('nav').hidden;
    $('deco').hidden = $('nav').hidden || phase === 'open' || !Town.you || !Nest.here(Town.you.x) || !homeDecorReady();
    $('sweep').hidden = !S.metal.got || $('nav').hidden || phase === 'open' || phase === 'decor' || !Town.you || inside(Town.you.x);
    $('sweep').setAttribute('aria-pressed', !!S.metal.on);
    $('snap').hidden = !S.snap.got || $('nav').hidden || phase === 'open' || phase === 'decor';
    m.classList.toggle('shut', phase === 'open');
    if (phase !== 'evening') m.classList.remove('call');
    if (m.dataset.w !== word) {
      m.dataset.w = word;
      m.innerHTML = `<i data-i="icon:${late ? 'moon' : word === 'Back' ? 'map' : 'cup'}:32"></i>${word}`;
      m.classList.toggle('bed', late);
      m.setAttribute('aria-label', word === 'Stay open' ? word : { Bed: 'Go to bed', Party: 'Go to the festival', Results: 'Fishing contest results', Cafe: 'Cafe', Back: 'Back to town', Close: 'Close the cafe' }[word]);
      icons(m);
    }
  }
  const buyBtn = (cost, attr, word = '') => `<button class="buy ${canPay(cost) ? '' : 'no'}" ${attr}>${word}${costHtml(cost)}</button>`,
    // something still locked says only when it will open
    offer = (x, attr, word, cost = x.cost) => (open(x) ? buyBtn(cost, attr, word) : `<span class="lock">${knows(x) ? `Level ${x.lv}` : `With ${REG[x.need].name}`}</span>`),
    trainCost = (s) => {
      const k = S.staff[s.id] - s.skill;
      return { coins: Math.round((s.lesson * 0.8 * 2.1 ** k) / 10) * 10 };
    },
    // what you can pay for now, then what you are saving for, what you own, and a peek at what is next
    soon = (L, n, mine = () => false, cost = (x) => x.cost) => {
      const rank = (x) => (mine(x) ? 2 : canPay(cost(x)) ? 0 : 1);
      return [...L.filter((x) => mine(x) || open(x)).sort((a, b) => rank(a) - rank(b)), ...L.filter((x) => !mine(x) && !open(x)).sort((a, b) => (a.lv || 1) - (b.lv || 1)).slice(0, n)]; // the peek is always the very next one
    },
    pips = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
  // for the counter he sells the next make of every kind
  const nextKits = () => {
    const offers = recipeOffers();
    return Object.keys(KIT_NAMES).flatMap((k) => UPGRADES.find((u) => u.kit === k && !S.own[u.id] && kitAvailable(u, offers)) || []).sort((a, b) => a.lv - b.lv);
  };
  // a table needs a room it fits in
  const needs = (u) => (u.crew > Object.keys(S.staff).length ? { name: 'Two staff' } : (u.needs && !S.own[u.needs] && UPGRADES.find((x) => x.id === u.needs)) || (crowded(u, true) && { full: 1 }));
  // the picture of anything that can be bought (see UNLOCKS)
  const picOf = (x) =>
    x.pic ? x.pic : x.on ? 'decor:' + x.id : WALLS.includes(WALLS.find((w) => w.name === x.name)) ? 'wall:' + x.id : FLOORS.some((w) => w.name === x.name) ? 'floor:' + x.id : COUNTERS.includes(x) || COUNTERS.some((w) => w.name === x.name) ? 'bench:' + x.id : TOOLS[x.id] ? 'icon:t-' + x.id : x.perk ? 'pet:' + x.id : x.slot ? 'wear:' + x.id : CLOTHS.includes(CLOTHS.find((c) => c.id === x.id && c.name === x.name)) ? 'cloth:' + x.id : D[x.id]?.name === x.name ? 'food:' + x.id : STF[x.id] ? 'staff:' + x.id : PROJECTS.some((p) => p.id === x.id) ? 'icon:p-' + x.id : 'icon:u-' + x.id;
  // one picture card: a picture, a name, one number, one button
  // the ingredient of a dish, and what a plate earns more with it
  const tile = (i, name, mid, btn, cls = '') => `<div class="tile ${cls}"><i data-i="${i}"></i><h3>${name}</h3>${mid || ''}${btn || ''}</div>`,
    starRow = (n, say = 'stars') => `<span class="star" aria-label="${n} of 5 ${say}">${pips(n)}</span>`,
    barOf = (v, cls = '') => `<div class="bar ${cls}"><i style="width:${clamp(v, 0, 1) * 100}%"></i></div>`,
    dots = (n, of) => `<span class="dots" aria-label="${n} of ${of}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`,
    useBtn = (attr, word) => `<button class="buy alt" ${attr}>${word}</button>`,
    onNow = (word) => `<span class="lock on">${word}</span>`,
    winCard = (w) => (w ? `<div class="win">${w.why ? `<u><i data-i="${w.why[0]}:24"></i>${esc(w.why[1])}</u>` : ''}<i data-i="${w.i}"></i><b>${esc(w.t)}</b><small>${esc(w.s)}</small>${w.from ? `<em class="from"><i data-i="folk:${w.from}:34"></i>From ${REG[w.from].name}</em>` : ''}</div>` : '');
  // the parcel to open next: how many there are, and what this one is for
  // what all of them are for, the same ones on one line
  function whyList() {
    const N = {};
    for (const w of [...S.why[1].slice(-S.gold || 99), ...S.why[0].slice(-S.boxes || 99)]) N[w] = (N[w] || 0) + 1;
    return Object.entries(N).map(([w, n]) => (([i, t]) => `<li><i data-i="${i}:30"></i>${esc(t)}${n > 1 ? `<b>×${n}</b>` : ''}</li>`)(w.split('|'))).join('');
  }
  let farNow = []; // the two on the page: what you tap is what comes, also when midnight has just passed
  // Pell's catalogue: two things from far away; they come on another real day
  function far() {
    const o = S.next.order;
    if (!o && coveLevel() < 6) return '';
    const L = (farNow = o ? [] : Tomorrow.offers(today(), coveLevel(), S.things, S.clothes));
    if (!o && !L.length) return '';
    return `<h3 class="sec">Pell’s catalogue <em>Takes a real day</em></h3><div class="tiles">${o ? tile(o.pic + ':112', o.name, '<small>On its way</small>', '<span class="lock">Tomorrow</span>', 'on') : L.map((x, i) => tile(x.pic + ':112', x.name, '<small>From far away</small>', offer(x, `data-far="${i}"`))).join('')}</div>`;
  }
  // how many of them there are; n = 1: without the ones on the terrace
  const haveSeats = (n) => Array.from({ length: tables() }, (_, i) => S.seats[i] || 1).filter((q) => q === n).length,
    haveOut = () => UPGRADES.filter((u) => u.out && S.own[u.id]).length,
    singlesOf = (u) => (u.out ? haveOut() : Math.max(1, haveSeats(1) - haveOut()));
  const spots = {},
    askedRoom = {}; // looking for room takes a while, and the shop asks again at every repaint
  const roomKey = (n, places, seats) => JSON.stringify([n, Object.keys(S.own).length, places, seats]),
    roomFor = (places, seats, n = tables()) => {
      const k = roomKey(n, places, seats);
      return k in askedRoom ? askedRoom[k] : (askedRoom[k] = Room.holds(S.own, n, places, seats));
    },
    // Tables for two and four need floor as well: no more tables than everybody can still walk round.
    // old: only what the shop has found out already, without looking again
    crowded = (u, old) => {
      if (!u.table || u.out || (!S.extra && !Object.values(S.seats).some((q) => q > 1))) return false;
      return old ? askedRoom[roomKey(tables() + 1, S.places, S.seats)] === null : !roomFor(S.places, S.seats, tables() + 1);
    };
  // one more of that size: which table it will be, where all of them stand then, and what it costs; nothing when the room is full
  function biggerNow(x) {
    const i = tables(),
      seats = { ...S.seats, [i]: x.n },
      k = roomKey(i + 1, S.places, seats) + S.decor.length,
      // best where everything else stays as it is; or else one small table moves over, furniture makes way, or all the tables are set out afresh
      at = (decor) => {
        const q = Room.spot(S.own, i, S.places, decor, S.seats, x.n);
        return q ? { ...S.places, [i]: q } : Room.squeeze(S.own, i, S.places, decor, S.seats, x.n);
      },
      L = (spots[k] ??= at(S.decor) || at([]) || 0) || roomFor(S.places, seats, i + 1);
    return L && { i, places: L, cost: { coins: Math.round((x.cost * x.more ** haveSeats(x.n)) / 10) * 10 } };
  }
  // Bigger tables used to take the place of small ones. Those come back, as soon as there is a place for them where nothing of yours has to move.
  function giveBack() {
    if (!S.owed) return;
    if (!canWalk() || phase !== 'morning' || inside(Town.you.x)) return later(4, giveBack);
    let n = 0;
    for (; S.owed > 0; n++) {
      const i = tables(),
        L = Room.spot(S.own, i, S.places, S.decor, S.seats);
      if (!L) break;
      S.places[i] = L;
      S.extra++;
      S.owed--;
    }
    if (!n) return;
    toast(n > 1 ? 'Your small tables are back!' : 'Your small table is back!', `seats:1.${S.tset}.${S.cset}`);
    save();
    repaint();
  }
  const PERK = { coins: 'More coins', ground: 'More wild finds', guests: 'More guests', fruit: 'More fruit', xp: 'Faster levels', fish: 'More fish', easy: 'Longer gold', lucky: 'Golden guests', deal: 'Friend’s prices in the shop', bank: 'Your coins grow faster' };
  const homeDecorReady = () => cafeDecorReady() || (S.total > 0 && HOMEWARE.some(d => d.lv && (S.things[d.id] || (d.cost && open(d) && canPay(d.cost)))));
  const roomBtn = () => !(Nest.here(Town.you.x) ? homeDecorReady() : cafeDecorReady()) ? '' : '<button class="go alt" data-decorate><i data-i="icon:sofa:36"></i>Decorate</button>';
  let wearSlot = 'hat', wearTurn = 0, wearDrag = null, wearIgnore = 0;
  let fitting = null;
  function fitClothes(item) {
    if (!item && !fitting) return;
    fitting = item || null;
    wearNow(S);
    if (item) LOOK[item.slot] = item.id;
    Town.dress();
    wearTurn = 0;
    if (item) {
      const y = Town.you;
      y.ry = y.R.g.rotation.y = (item.slot==='back' ? Math.PI : 0) - .2;
    }
    dirty = true;
  }
  $('sheet').addEventListener('pointerdown',e=>{
    if((page==='wear'||fitting) && e.isPrimary && e.target===$('sheet')) wearDrag={x:e.clientX,t:wearTurn,id:e.pointerId};
  });
  $('sheet').addEventListener('pointermove',e=>{
    if((page!=='wear'&&!fitting)||!wearDrag||wearDrag.id!==e.pointerId||Math.abs(e.clientX-wearDrag.x)<6)return;
    wearTurn=wearDrag.t+(e.clientX-wearDrag.x)*.018;
    wearIgnore=performance.now()+480;
  });
  for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,e=>{
    if(!wearDrag||wearDrag.id!==e.pointerId)return;
    if(wearTurn!==wearDrag.t)wearIgnore=performance.now()+480;
    wearDrag=null;
  },true); // the drawer of the wardrobe that is open
  // Pages give [title, html]; pages that sell things show the purse on top.
  const SELLS = ['shelf', 'town', 'menu', 'staff', 'site'];
  /* ---------- goods ---------- */
  // Things are bought in the shops only. GOODS draws one thing as a tile: on a shelf with its price, on the pages of the menu only what is yours.
  const box = (L, cls = '') => `<div class="tiles ${cls}">${L.join('')}</div>`,
    part = (t, L, cls) => (L.length ? `<h3 class="sec">${t}</h3>${box(L, cls === 'three' && L.length === 1 && page !== 'goals' ? 'wide' : cls)}` : ''),
    toShop = (where, word, pic) => {
      const s = STOPS.find((s) => s.id === where.split('.')[0]);
      return stopUp(s) ? `<button class="go alt" data-shop="${where}"><i data-i="${pic}:36"></i>${word}</button>` : '';
    };
  // what is in your arms already, over every shelf of the gift shop
  const ARMS = 3,
    armsRow = () => `<div class="arms">${Array.from({ length: ARMS }, (_, i) => (S.arms[i] ? `<i data-i="gift:${S.arms[i]}:56"></i>` : '<u></u>')).join('')}<small>${S.arms.length ? 'Now take it to a friend' : 'You can carry three'}</small></div>`;
  const SEEN_ON = { wall: 1, floor: 1, bench: 1, cloth: 1 }; // what can be seen in your cafe before you pay
  const petHelp = {
    ground:'finds more in the wild', guests:'brings guests in sooner', fruit:'finds more fruit',
    fish:'helps you catch more fish', easy:'keeps dishes golden longer',
    coins:'earns you more per meal', lucky:'attracts more golden guests',
  };
  function bedHelp() {
    const p = pet();
    const title = p ? `${p.name} ${petHelp[p.perk]}` : 'A boost for your companion';
    return `<div class="petHelp">${p ? `<i data-i="pet:${p.id}:46"></i>` : ''}<div><b>${title}</b><small>Each bed adds ${Math.round(BED_BONUS*100)}% of the usual bonus, even in storage.</small></div></div>`;
  }
  // Fitting clothes never changes which pet supplies the day's bonus.
  let petFitting = null;
  const dressingPet = () => petFitting && S.pets[petFitting.id] ? petFitting.id : S.pet;
  function outfitPreview(shop) {
    const id = dressingPet(), p = PETS.find(q => q.id === id);
    if (!p) return '';
    const w = S.care.on[id] || {};
    const clothes = [w.hat, w.neck].map(k => Care.BY[k]?.name).filter(Boolean);
    const attire = w.hat || w.neck ? `outfit:${id}.${w.hat || ''}.${w.neck || ''}` : `pet:${id}`;
    return `<div class="outfitPreview"><i data-i="${attire}:88"></i><span><b>For ${p.name}</b>${clothes.length ? `<small>${clothes.join(' · ')}</small>` : ''}</span>${shop ? toShop('cot1.hats', 'Shop', 'care:pbow') : ''}</div>`;
  }
  // Where a piece actually is matters more than the fact you own it.
  const pieceHome = id => S.decor.some(p => p.id === id) ? 'In your café' :
    S.nest.put.some(p => p.id === id) ? 'At home' : 'In your box';
  function furnitureTile(x) {
    const mine = S.things[x.id], ready = mine || open(x), info = [];
    if(page==='shelf'&&shelfOn==='rugs'&&x.on==='rug')info.push(peekButton('rug',x));
    if (ready && x.id === 'tree') info.push('<small>Changes with the seasons</small>');
    if (ready && !mine && x.on && !HOMEWARE.includes(x)) info.push('<small class="perk">' + GuestBook.describe(S, x) + '</small>');
    if (!mine) info.push(newTag('decor:' + x.id));
    if (x.n && (mine || x.of)) info.push('<small>' + Decor.quantity(x, S) + '</small>');
    if (x.charm && ready) info.push(`<small>+${Math.round(x.charm * 100)}% coins</small>`);
    // Offer the next price deliberately, so a double tap never buys two.
    if (mine && page === 'shelf' && DECOR.some(d => d.of === x.id && !S.things[d.id]))
      info.push('<button class="side" data-another="' + x.id + '">Another?</button>');
    const action = mine ? `<span class="lock on" data-owned="${x.id}">${pieceHome(x.id)}</span>` : offer(x, `data-thing="${x.id}"`);
    return tile(`decor:${x.id}:112`, Decor.shopName(x, S.season), info.join(''), action, 'furnitureCard ' + (mine ? 'on' : ready ? '' : 'locked'));
  }
  const GOODS = {
    present: (g) => tile(`gift:${g.id}:92`, g.name, '', offer(g, `data-present="${g.id}"`), open(g) ? '' : 'locked'),
    tool(id) {
      const step = toolStep(id),
        can = step && toolNext(id) && open(step);
      return tile(`icon:t-${id}:80`, step ? toolName(id, S.tool[id]) : TOOLS[id].name, dots(S.tool[id], toolTop(id)), !step ? onNow('Finest') : offer(step, `data-tool="${id}"`), !step || can ? '' : 'locked');
    },
    up: (u) => (needs(u) || crowded(u), tile(u.table ? `seats:1.${S.tset}.${S.cset}:112` : `icon:u-${u.id}:92`, u.name, (u.kit&&page==='shelf'?peekButton('machine',u):'') + (u.id === 'table2' && open(u) ? '<small>Seat one more guest</small>' : u.table && open(u) ? `<small>You have ${singlesOf(u)}</small>` : open(u) && (u.charm || u.room || u.kit) ? `<small>${u.kit ? machineNote(u) : u.room ? 'Room for more tables' : `+${u.charm * 8}% coins`}</small>` : ''), !needs(u) ? offer(u, `data-up="${u.id}"`) : `<span class="lock">${needs(u).full ? 'Needs more room' : needs(u).name + ' first'}</span>`, open(u) && !needs(u) ? '' : 'locked')),
    seat(x) {
      const m = biggerNow(x);
      return tile(`seats:${x.n}.${S.tset}.${S.cset}:112`, x.name, open(x) ? `<small>You have ${haveSeats(x.n)}</small>` : '', !open(x) ? offer(x, '') : m ? offer({ ...x, cost: m.cost }, `data-seat="${x.n}" data-nth="${m.i}"`) : `<span class="lock">Needs more room</span>`, open(x) && m ? '' : 'locked');
    },
    nest: (x) => tile('icon:u-room2:92', x.name, open(x) ? '<small>More room to decorate</small>' : '', offer(x, `data-roomy="${x.id}"`), open(x) ? '' : 'locked'),
    // a look for the whole cafe: k is what S calls it, pic its picture, attr what a tap does
    look: (k, pic, attr) => (c) => tile(`${pic}:${c.id}:${page === 'shelf' && SEEN_ON[k] ? 100 : 104}`, c.name, (S[k + 's'][c.id] ? '' : newTag(`${k}:${c.id}`)) + (page === 'shelf' && SEEN_ON[k] && (S[k + 's'][c.id] || open(c)) ? `<button class="see" data-see="${k}:${c.id}" aria-pressed="${!tried.room && tried[k] === c.id}" aria-label="See ${c.name} in your cafe"></button>` : ''), S[k] === c.id ? onNow('In use') : S[k + 's'][c.id] ? useBtn(`data-${attr(c.id)}`, 'Use') : offer(c, `data-${attr(c.id)}`), S[k] === c.id ? 'on' : S[k + 's'][c.id] || open(c) ? '' : 'locked'),
    thing: furnitureTile,
    wear(c) {
      const on = S[c.slot] === c.id;
      return tile(`wear:${c.id}:112`, c.name, '', page !== 'wear' && S.clothes[c.id] ? onNow(on ? 'Wearing' : 'In your wardrobe') : on ? (c.slot === 'top' ? onNow('Wearing') : useBtn(`data-off="${c.slot}"`, 'Take off')) : S.clothes[c.id] ? useBtn(`data-put="${c.id}"`, 'Wear') : offer(c, `data-put="${c.id}"`), on ? 'on' : S.clothes[c.id] || open(c) ? '' : 'locked');
    },
    pet(p) {
      const mine = S.pets[p.id],
        on = S.pet === p.id;
      return tile(`pet:${p.id}:112`, p.name, mine || open(p) ? `<small>${PERK[p.perk]}</small>${mine ? `<span class="love" aria-label="${hearts5(p.id)} of 5 hearts">${'♥'.repeat(hearts5(p.id))}<s>${'♥'.repeat(5 - hearts5(p.id))}</s></span>` : ''}` : `<small>${p.kind}</small>`, on ? onNow('With you') : mine ? useBtn(`data-pet="${p.id}"`, 'Come along') : offer(p, `data-pet="${p.id}"`), on ? 'on' : mine || open(p) ? '' : 'locked');
    },
    // one thing for pets; k: the drawer it lies in
    care: (k) => (x) => {
      const c = S.care,
        own = k !== 'food' && c[k][x.id],
        on = k === 'toys' ? c.toy === x.id : k === 'beds' ? c.bed === x.id : k === 'wear' && (c.on[dressingPet()] || {})[x.on] === x.id,
        note = { food: `<small>${x.days} day${x.days === 1 ? '' : 's'} per meal<br>${c.food[x.id] || 0} left</small>`, beds: own && page !== 'shelf' ? '<small>Bonus active</small>' : '', toys: S.pet && own && PET_LOVES[S.pet] === x.id && c.did[S.pet] ? '<small>Favourite!</small>' : '' }[k] || '',
        btn = !own ? offer(x, `data-care="${x.id}"`) : k === 'wear' ? useBtn(`data-care="${x.id}"`, on ? 'Take off' : 'Wear') : on ? onNow(k === 'toys' ? 'In hand' : 'At home') : useBtn(`data-care="${x.id}"`, 'Use');
      return tile(`care:${x.id}:84`, x.name, open(x) ? note : '', btn, on ? 'on' : own || open(x) ? '' : 'locked');
    },
    rod() {
      const lv = S.tool.rod,
        step = toolStep('rod');
      return tile('icon:t-rod:80', step ? toolName('rod', lv) : 'Moonsilver rod', `${lv ? '' : `<small>With your own you can fish all day</small>`}${dots(lv, 5)}<span class="who">${step ? FISH.filter((f) => f.rod === lv + 1).slice(0, 4).map((f) => swimmer(f)).join('') : ''}</span>`, step ? offer(step, 'data-tool="rod"') : onNow('Finest'), step && !open(step) ? 'locked' : '');
    },
    bait(n, i) {
      const own = S.tool.bait > i,
        lv = S.tool.rod,
        b = TOOL_STEPS.bait[i],
        on = own && S.baitOn === i + 1;
      return tile(`icon:b-${i + 1}:80`, n, `<span class="who">${FISH.filter((f) => f.loves === i + 1 && f.rod <= Math.max(1, lv)).slice(-4).map((f) => swimmer(f)).join('')}</span>`, on ? onNow('On the hook') : own ? useBtn(`data-hook="${i + 1}"`, 'Use') : lv ? offer(b, 'data-tool="bait"') : '<span class="lock">Rod first</span>', on ? 'on' : own || (lv && open(b)) ? '' : 'locked');
    },
  };
  const swimmer = (f, z = 34) => `<i data-i="fish:${f.id}:${z}" class="${S.fish[f.id] ? '' : 'dim'}"></i>`, // a dark shape until you have met
    LOOK3 = {
      tset: GOODS.look('tset', 'tset', (id) => `set="tset:${id}"`),
      cset: GOODS.look('cset', 'cset', (id) => `set="cset:${id}"`),
      cloth: GOODS.look('cloth', 'cloth', (id) => `lay="${id}"`),
      wall: GOODS.look('wall', 'wall', (id) => `paper="${id}"`),
      floor: GOODS.look('floor', 'floor', (id) => `boards="${id}"`),
      bench: GOODS.look('bench', 'bench', (id) => `bench="${id}"`),
    },
    loanNote = () => {
      if (!lending()) return '';
      const n = castsLeft();
      const count = n ? `${n} cast${n === 1 ? '' : 's'} left today` : 'More casts tomorrow';
      return `<div class="loanNote"><b>Finlo’s rod · ${count}</b><small>Three casts a day with his rod. You each keep half the coins.</small></div>`;
    },
    creelOf = () => FISH.filter((f) => S.creel[f.id]),
    creelRow = () => (creelOf().length ? `<div class="creel">${creelOf().map((f) => `<span>${swimmer(f, 46)}<b>${S.creel[f.id][0]}</b></span>`).join('')}</div>` : '<p class="none">Your fishing basket is empty.</p>'),
    ranksRow = () => {
      const c = contestOn();
      return c ? `<h3 class="sec"><i data-i="icon:star:26"></i>Biggest catch today</h3><div class="ranks">${ranks(c).map(([w, cm], i) => `<div class="${w === 'you' ? 'me' : ''}"><b>${i + 1}</b><i data-i="folk:${w}:46"></i><span>${cm ? cm + ' cm' : '...'}</span></div>`).join('')}</div>` : '';
    },
    wares = (L, n, mine) => soon(L, n, mine),
    clothesFor = (slot) => wares(CLOTHES.filter((c) => c.slot === slot && (!c.story || S.clothes[c.id])).sort((a, b) => (a.lv || 0) - (b.lv || 0)), 2, (c) => S.clothes[c.id]),
    // what can be bought more than once: only the next one, or the last when you have them all
    single = (L) => L.filter((x) => !x.n || ((!x.of || S.things[x.of]) && !(S.things[x.id] && L.some((y) => y.of === x.id)))),
    decorFor = (on, f = () => true) => wares(single(DECOR.filter((x) => x.on === on && f(x))), 2, (x) => S.things[x.id]),
    careFor = (L) => L.filter((x) => open(x)).concat(L.filter((x) => !open(x)).slice(0, 1)),
    isTable = (u) => !!u.table;
  // decor you have not seen yet gets a mark for as long as you stay at its stand; nothing is marked the first time you come
  const STOCK = { paper: ['wall', () => WALLS], boards: ['floor', () => FLOORS], stoves: ['bench', () => COUNTERS], cloth: ['cloth', () => CLOTHS], sofa: ['decor', () => DECOR.filter((x) => x.on === 'floor')], pics: ['decor', () => DECOR.filter((x) => x.on === 'wall' || x.on === 'shelf')], rugs: ['decor', () => DECOR.filter((x) => x.on === 'rug')], house: ['decor', () => HOMEWARE.filter((x) => x.lv)] };
  let marked = new Set();
  function markNew(stand) {
    marked = new Set();
    if (!STOCK[stand]) return;
    const [kind, list] = STOCK[stand],
      L = list().filter(open),
      mine = kind === 'decor' ? S.things : S[kind + 's'],
      met = (x) => S.known[`${kind}:${x.id}`] || S.saw[x.id] || mine[x.id];
    // what everybody owns from the start (no level) does not count as having been here
    if (L.some((x) => x.lv && met(x))) for (const x of L) if (!x.copyOf && !met(x)) marked.add(`${kind}:${x.id}`);
    for (const x of L) S.known[`${kind}:${x.id}`] ||= 1;
  }
  const newTag = (key) => (marked.has(key) ? '<em class="new">New</em>' : ''),
    newFirst = (kind, L) => [...L.filter((x) => marked.has(`${kind}:${x.id}`) && canPay(x.cost)), ...L.filter((x) => !(marked.has(`${kind}:${x.id}`) && canPay(x.cost)))];
  // many things on one page lie in groups, and a picture on top leads to each: [word, picture, what belongs there]; the last group takes the rest
  const has = (ids) => { const L = ids.split(' '); return (x) => L.includes(x.copyOf || x.id); },
    SORTS = {
      sofa: [
        ['Tidekeep Inn', 'decor:keepsea', (x) => !!x.collection],
        ['Plants', 'decor:fern', has('fern monstera palm tree cactus olivetree flowercart lemons chimearch')],
        ['Seats', 'decor:armchair', has('armchair sofa swing whalebench nook toadstools bear')],
        ['Lamps', 'decor:lamp', has('lamp moonlamp lanterntree startable fire')],
        ['Big things', 'decor:bookcase', () => true],
      ],
      house: [
        ['Beds', 'decor:hbed', (x) => x.kind === 'bed'],
        ['Cosy', 'decor:hchair', has('hrock hknit hrecord hmusic hstar hwindow htub hbarrel hgreens haqua hcoat hnight')],
        ['Treasure shelves', 'decor:gshelfsea', (x) => x.kind === 'gems'],
        ['Useful', 'decor:htable', has('htable hdesk hstudy hkitchen hcook hdress hsew')],
        ['Play', 'decor:htoy', () => true],
      ],
      pics: [
        ['Tidekeep Inn', 'decor:keepbanner', (x) => !!x.collection],
        ['Windows', 'decor:wcot', (x) => x.window],
        ['Shelves', 'decor:sbrose', (x) => x.board],
        ['Trinkets', 'decor:ojar', (x) => x.on === 'shelf'],
        ['Pictures and more', 'decor:seapic', () => true],
      ],
      rugs: [
        ['Tidekeep Inn', 'decor:keepstar', (x) => !!x.collection],
        ['Rugs', 'decor:rugcat', (x) => !x.mat],
        ['Doormats', 'decor:mheart', () => true],
      ],
      all: [
        ['Furniture', 'decor:armchair', (x) => x.on === 'floor'],
        ['Walls', 'decor:seapic', (x) => x.on === 'wall'],
        ['Trinkets', 'decor:ojar', (x) => x.on === 'shelf'],
        ['Rugs', 'decor:rugcat', (x) => x.on === 'rug'],
      ],
    };
  function groups(sorts, L, draw, cls = '', first = '') {
    const G = sorts.map(() => []);
    for (const x of L) G[sorts.findIndex(([, , f]) => f(x))].push(x);
    let full = sorts.map(([word, pic], i) => [word, pic, G[i]]).filter(([, , g]) => g.length);
    // A stock check also draws every other shelf in the background.
    // Only the stand on screen can set or reuse its current display.
    if (page === 'shelf' && draw === furnitureTile && sorts === SORTS[shelfOn]) {
      // Keep a purchased card under the finger until the player leaves the shelf.
      // A matching copy must not replace the purchase button during a double tap.
      if (furnitureDisplay?.stand === shelfOn && furnitureDisplay.sorts === sorts) full = furnitureDisplay.groups;
      else {
        if (sorts === SORTS.sofa && S.season === 1) {
          const at = full.findIndex(([, , items]) => items.some(d => d.id === 'tree' && open(d) && !S.things.tree));
          if (at >= 0) {
            const [plants] = full.splice(at, 1);
            plants[1] = 'decor:tree';
            plants[2].sort((a, b) => (b.id === 'tree') - (a.id === 'tree'));
            full.unshift(plants);
          }
        }
        furnitureDisplay = { stand: shelfOn, sorts, groups: full };
      }
    }
    if (full.length < 2) return first + box((full[0]?.[2] || []).map(draw), cls);
    return jumps(full, draw === furnitureTile && page === 'shelf') + first + full.map(([word, , g]) => `<h3 class="sec" id="to-${word.replace(/\W/g, '')}">${word}</h3>${box(g.map(draw), cls)}`).join('');
  }
  const jumps = (L, compact = false) => {
    const short = { 'Tidekeep Inn': 'Inn', 'Big things': 'Large', 'Pictures and more': 'Pictures', 'Treasure shelves': 'Treasures' };
    return `<div class="jumps${compact ? ' furnitureJumps' : ''}">${L.map(([word, pic]) =>
      `<button data-jump="${word.replace(/\W/g, '')}" aria-label="${word}">${compact ? short[word] || word : `<i data-i="${pic}:40"></i>${word}`}</button>`).join('')}</div>`;
  };
  /* ---------- trying on ---------- */
  // a wallpaper or floor you tap in the décor shop hangs in your cafe for as long as you look; S keeps what is yours
  const samples={
    glass:['brick','cream','wicker','moss'],sweets:['candy','cream','stool','blush'],
    reef:['scale','shell','shell','sea'],lodge:['birch','pine','stool','gingham'],
    harbour:['deck','drift','ladder','plain'],orrery:['dial','moon','velvet','moon']
  };
  const peekButton=(k,x)=>`<button class="see" data-see="${k}:${x.id}" aria-label="Preview ${x.name}" aria-pressed="${tried[k]===x.id}"></button>`;
  function sampleRooms(){
    return '<div class="tryRooms"><b>Try a room</b>'+Object.keys(samples).map(id=>`<button data-see="room:${id}" aria-pressed="${tried.room===id}">${WALLS.find(w=>w.id===id).name}</button>`).join('')+'</div>';
  }
  function trialBar(){
    if(!tried.machine)return S.bar;
    const bar=S.bar.slice(),i=bar.indexOf('');
    bar[i<0?0:i]=tried.machine;
    return bar;
  }
  function trialFloor(){
    if(!tried.rug)return S.decor;
    const spot={id:tried.rug,x:0,z:Math.min(7,Room.d-.24-Decor.BY[tried.rug].d/2),r:0};
    return [spot,...S.decor.filter(p=>!Room.onRug(p))];
  }
  let tried = {}; // { wall, floor, bench }: ids
  const trying = () => page === 'shelf' && ((shelfOn==='rugs'&&!!tried.rug)||(shelfOn==='stoves'&&!!tried.machine)||(shelfOn==='paper'&&!!tried.room)||(!tried.room&&shelfOn === 'cloth' && !!tried.cloth) || !tried.room && (shelfOn === 'paper' || shelfOn === 'boards') && !!(tried.wall || tried.floor) || (shelfOn === 'stoves' && !!tried.bench)),
    lookOf = (L, w) => L.find((c) => c.id === (tried[w] || S[w])) || L[0];
  function tryOn(w, id) {
    if(tried.room||tried.machine||tried.rug||['rug','room','machine'].includes(w)) tried={};
    if(w==='room'){
      const [floor,set,chair,cloth]=samples[id];
      tried={wall:id,floor,set,chair,cloth};
    }
    tried[w] = id;
    repaint();
  }
  function tryNone() {
    if(!Object.keys(tried).length)return;
    const same = !tried.room&&!tried.rug&&!tried.machine&&['wall', 'floor', 'bench', 'cloth'].every((k) => (tried[k] || S[k]) === S[k]);
    tried = {};
    if (!same) repaint();
  }
  // what lies on each stand of the shops (shops.js)
  const tryHint = () => (S.hints.see ? '' : '<p class="none">Tap one to see it in your cafe</p>');
  const SHELF = {
    tables: () => {
      const more = wares(UPGRADES.filter((u) => isTable(u) && !S.own[u.id] && !(u.out && needs(u))).sort((a, b) => a.lv - b.lv), 0).filter((u, i, L) => !i || (u.out && u === L.find((q) => q.out) && crowded(L[0]))); // he makes them one at a time; no room indoors must not hide the ones for the terrace
      return S.own.table2 ? box([...more.map(GOODS.up), ...SEATS.map(GOODS.seat)]) + part('Table sets', wares(TABLES, 1, (c) => S.tsets[c.id]).map(LOOK3.tset)) : box(more.slice(0, 1).map(GOODS.up));
    },
    chairs: () => box(wares(CHAIRS, 1, (c) => S.csets[c.id]).map(LOOK3.cset)),
    tools: () => box(Object.keys(TOOLS).filter((id) => !TOOLS[id].shop).map(GOODS.tool), 'three'),
    build: () => box(wares(UPGRADES.filter((u) => !isTable(u) && !u.kit && !S.own[u.id]), 2).map(GOODS.up)),
    // kettles, toasters, ovens: what you can have now, and one or two to dream of
    stoves: () => {
      const kits = nextKits().filter(open).sort((a,b) => a.make - b.make),
        L = newFirst('bench', wares(COUNTERS, 2, (c) => S.benchs[c.id]));
      return jumps([['Counters', `bench:${S.bench}`], ['To cook with', 'kit:kettle1']]) + `<h3 class="sec" id="to-Tocookwith">To cook with</h3><p class="fitHint">${kits.length ? 'Cook with an appliance to unlock its next upgrade.' : 'New appliances arrive with recipes. Cook with one to unlock upgrades.'}</p>${box(kits.map(GOODS.up))}<h3 class="sec" id="to-Counters">Counters</h3>` + tryHint() + box(L.map(LOOK3.bench));
    },
    ...Object.fromEntries(Object.keys(SLOTS).map((k) => [k, () => '<p class="fitHint">Tap a picture to try it on. Tap the price to buy it.</p>' + box(clothesFor(k).map(GOODS.wear))])),
    pets: () => box(wares(PETS, 2, (p) => S.pets[p.id]).map(GOODS.pet)),
    food: () => `<div class="petHelp"><div><b>5 meals per bag</b>${Object.keys(S.pets).length > 1 ? '<small>One meal feeds all your pets.</small>' : ''}</div></div>` + box(careFor(PET_FOOD).map(GOODS.care('food'))),
    toys: () => box(careFor(PET_TOYS).map(GOODS.care('toys'))),
    hats: () => outfitPreview(false) + box(careFor(PET_WEAR).map(GOODS.care('wear'))),
    beds: () => bedHelp() + box(careFor(PET_BEDS).map(GOODS.care('beds'))),
    paper: () => sampleRooms() + tryHint() + box(newFirst('wall', wares(WALLS, 1, (c) => S.walls[c.id])).map(LOOK3.wall), 'three'),
    boards: () => tryHint() + box(newFirst('floor', wares(FLOORS, 1, (c) => S.floors[c.id])).map(LOOK3.floor), 'three'),
    cloth: () => tryHint() + box(newFirst('cloth', wares(CLOTHS, 1, (c) => S.cloths[c.id])).map(LOOK3.cloth)),
    sofa: () => groups(SORTS.sofa, newFirst('decor', decorFor('floor')), GOODS.thing),
    pics: () => groups(SORTS.pics, newFirst('decor', [...decorFor('wall', (x) => x.window), ...decorFor('wall', (x) => x.board), ...decorFor('shelf'), ...decorFor('wall', (x) => !x.window && !x.board)]), GOODS.thing),
    rugs: () => groups(SORTS.rugs, newFirst('decor', [...decorFor('rug', (x) => !x.mat), ...decorFor('rug', (x) => x.mat)]), GOODS.thing),
    house: () => groups(SORTS.house, newFirst('decor', wares(HOMEWARE.filter((x) => x.lv), 2, (x) => S.things[x.id])), GOODS.thing, '', NESTS.filter((x, i) => i === S.nest.size + 1).map((x) => box([GOODS.nest(x)], 'wide')).join('')),
    rods: () => loanNote() + box([GOODS.rod()]),
    worms: () => box(TOOLS.bait.names.map((n, i) => (i > S.tool.bait ? '' : GOODS.bait(n, i)))),
    sell: () => {
      const sum = creelOf().reduce((a, f) => a + S.creel[f.id][1], 0);
      return creelRow() + (sum ? `<button class="go" data-sell>Sell<i data-i="icon:coin:30"></i>${num(sum)}</button>` : '');
    },
    save: () => {
      const B = S.bank,
        P = pigNow(),
        got = payIn(),
        room = Math.max(0, P.cap - B.in),
        row = (word, key, all) =>
          `<div class="row cash"><b>${word}</b>${[100, 1000, all].map((n, i) => `<button class="buy ${n > 0 && n <= all ? '' : 'no'}" data-${key}="${n}">${i > 1 ? 'Max' : num(n)}</button>`).join('')}</div>`;
      return `<div class="pig"><i data-i="icon:pig${B.pig}:92"></i><span><b><i data-i="icon:coin:34"></i>${exact(B.in)}</b>${barOf(Math.min(1, B.in / P.cap))}<small>${P.name}, holds ${P.cap.toLocaleString('en')}</small></span></div>${got ? `<p class="grew">+${num(got)} interest!</p>` : ''}
        <p class="none">It grows by about ${num(Math.min(B.in, P.cap) * rate())} coins per real day.<br>Only the first ${exact(P.cap)} earn interest, for up to ${BANK.DAYS} real days at a time.</p>
        ${row('Put in', 'putin', Math.min(Math.floor(S.coins), room))}${row('Take out', 'takeout', B.in)}`;
    },
    ...Object.fromEntries(Object.entries({ flowers: ['flower'], treats: ['choc', 'sweet'], cosy: ['tea', 'jam', 'cosy'], playful: ['fun', 'clever'], craft: ['made'] }).map(([k, L]) => [k, () => armsRow() + box(wares(PRESENTS.filter((g) => L.includes(g.kind)), 1).map(GOODS.present), 'three')])),
    pigs: () => box(PIGS.map((p, i) => tile(`icon:pig${i}:104`, p.name, `<small>Holds ${p.cap.toLocaleString('en')}</small>`, S.bank.pig === i ? onNow('Yours') : S.bank.pig > i ? onNow('Outgrown') : S.bank.pig < i - 1 ? `<span class="lock">${open(p) ? 'One size at a time' : 'Level ' + p.lv}</span>` : offer(p, `data-pig="${i}"`), S.bank.pig === i ? 'on' : open(p) ? '' : 'locked'))),
    board: () => ranksRow() || `<p class="none">Next contest: day ${CONTEST_DAY + 1}</p>`,
  };
  let shelfOn = null, furnitureDisplay = null;
  const tasteOf = (n) => ['No, thank you', 'It’s all right', 'Likes it', 'Loves it!'][n];
  const papers = () => {
    const L = [['Wallpaper', WALLS, 'wall'], ['Floors', FLOORS, 'floor']].map(([t, L, w]) => [t, `${w}:${S.nest[w]}`, L.filter((c) => S[w + 's'][c.id]).reverse().map((c) => tile(`${w}:${c.id}:84`, c.name, `<button class="see" data-nest="${w}:${c.id}" aria-label="Use ${c.name}"></button>`, S.nest[w] === c.id ? onNow('In use') : useBtn(`data-nest="${w}:${c.id}"`, 'Use'), S.nest[w] === c.id ? 'on' : ''))]);
    return jumps(L) + L.map(([t, , T]) => `<h3 class="sec" id="to-${t}">${t}</h3>${box(T, 'three')}`).join('') + toShop('cot2', 'Décor shop', 'wall:rose');
  };
  // four dishes at most are served: put one on, take one off, or swap
  let swapIn = null, inspecting = null;
  const recipeTiles = (t, L, f) => L.length ? `<h3 class="sec" data-mine>${t}</h3><div class="tiles">${L.map(f).join('')}</div>` : '';
  function swapChoices(id) {
    const dish = D[id];
    return `<div class="dishSwap"><i data-i="food:${id}:68"></i><div><b>${esc(dish.name)}</b><small>Which dish will it replace?</small></div><button class="mineLink" data-stop-swap>Cancel</button></div>
      <div class="swapList">${S.menu.map(old => {
        const name = esc(D[old].name);
        return `<button data-unserve="${old}" aria-label="Replace ${name} with ${esc(dish.name)}"><i data-i="food:${old}:60"></i><span>${name}</span><small><i data-i="icon:coin:18"></i>${num(menuCoins(old))}</small></button>`;
      }).join('')}</div>`;
  }
  function learnList() {
    if(S.study){
      const next=recipeQueue(S.study.id).slice(0,2);
      return next.length?`<details class="fieldNotes"><summary>Recipes to look forward to</summary>${next.map(d=>`<p>${d.name} · ${costHtml(d.cost)} · ${Study.words(Study.ms(S.studied+1))}</p>`).join('')}</details>`:'';
    }
    const choices = recipeOffers();
    if (!choices.length) {
      const wait = recipeMorning() - S.total;
      const next = DISHES.filter(d => !S.dish[d.id]).sort((a,b) => (a.lv||1)-(b.lv||1));
      const reason = !next.length ? 'You’ve learned every recipe!' :
        wait > 0 ? (wait === 1 ? 'New recipe tomorrow morning.' : 'Check back in ' + wait + ' mornings.') :
        next.some(d => d.need === 'finlo' && !knows(d) && d.lv <= coveLevel()) ? 'Finlo shares recipes when his shop opens.' :
        next[0].lv > coveLevel() ? 'More recipes at level ' + next[0].lv + '.' : 'More recipes as the town grows.';
      return '<p class="none recipeWait">' + reason + '</p>';
    }
    const available = choices.some(d => hasKit(d.id)),
      time = available ? `<small> · ${Study.words(Study.ms(S.studied))}</small>` : '';
    return `<h3 class="sec learnTitle"><span>Next recipe${time}</span><button class="mineLink" data-my-recipes aria-label="Jump to your recipes">Yours ↓</button></h3>
      <div class="tiles learnList${choices.length === 1 ? ' single' : ''}">${choices.map(d => tile(`food:${d.id}:100`, d.name,
        `<span class="worth"><small>From</small><i data-i="icon:coin:22"></i>${num(menuCoins(d.id))}</span>`,
        !hasKit(d.id) ? kitFirst(d) : buyBtn(d.cost, `data-learn="${d.id}" aria-label="Learn ${esc(d.name)} for ${exact(parts(d.cost)[0][1])} Cove Coins"`, 'Learn '))).join('')}</div>`;
  }
  // a recipe that nothing of yours could make: where to find what does
  const kitFirst = (d) => `<small>Made with ${/^[aeio]/.test(kitWord(d.id)) ? 'an' : 'a'} ${kitWord(d.id)}</small>` + (shown2('cafe') ? useBtn(`data-shop="work.stoves" data-seek="${nextKits().find(u => u.kit === kitOf(d.id))?.id || ''}"`, 'See the shop') : '<span class="lock">Soon in the shop</span>');
  // on the recipe page: this season's specials with what they take, then everything you have gathered and what it is good for
  function specialTiles() {
    if (!specialsOpen() && !Object.keys(S.batch).length) return '';
    const L = SPECIALS.filter((d) => (d.season === undefined || d.season === S.season || S.batch[d.id] > 0) && (d.takes !== 'fish' || S.tool.rod)),
      USE = { shell: 'For shell lamps, wreaths and wind chimes', wood: 'For barrels and the wooden gull' }, // sold among the furniture
      use = (k) => {
        const d = L.find((x) => x.takes === k);
        return d ? `For ${d.name.toLowerCase()}` : USE[k] || (k === 'ground' ? 'For a frame of pressed flowers' : 'Friends like them as a present');
      };
    return `<h3 class="sec">Seasonal specials</h3><p class="note">Prices are per serving. Only specials use ingredients.</p><div class="tiles">${L.map((d) => {
      const ok = hasKit(d.id), left = S.batch[d.id] || 0;
      return tile(`food:${d.id}:100`, d.name, `<span class="uses ${left || have(d.takes) >= d.n ? 'on' : ''}">${left ? `${portions(d, left)} left` : `<i data-i="icon:${itemPic(d.takes, S.season)}:24"></i>${Math.min(have(d.takes), d.n)}/${d.n} for ${portions(d)}`}</span>`, ok ? `<span class="worth"><i data-i="icon:coin:22"></i>${num(menuCoins(d.id))}</span>` : `<span class="lock">Needs ${/^[aeiou]/.test(kitWord(d.id)) ? 'an' : 'a'} ${kitWord(d.id)}</span>`, ok ? '' : 'locked');
    }).join('')}</div><h3 class="sec">Your finds</h3><div class="basketFinds">${Object.keys(FIND_NAMES).filter((k) => S.bag[k] > 0).map((k) => `<div><i data-i="icon:${itemPic(k, S.season)}:34"></i><b>${num(S.bag[k])}</b><span>${findName(k, S.bag[k])}<small>${use(k)}</small></span></div>`).join('') || '<p class="note">Nothing yet. Have a look round town!</p>'}</div>`;
  }
  const menuBtn = (id) => (S.menu.includes(id) ? onNow('On the menu') : useBtn(`data-serve="${id}"`, 'Put on menu'));
  // where the letter you carry has to go: to somebody out in town, or to a shop
  const postTo = () => {
    const id = S.letter.to,
      b = Town.pals.find((q) => (q.r || q.k)?.id === id);
    return b ? [b.x, b.z] : KEEPERS.find((k) => k.id === id)?.at.slice(0, 2) || HOMES[id]?.slice(0, 2) || [Town.you.x, Town.you.z];
  };
  // friends a goal sends you to: their face stands out on the map
  const stirs = () => phase === 'morning' && S.gran.hello && S.moved !== S.total && S.sights.last !== S.total && !S.letter && !mover() && oomNext() >= 0; // the whale waits at the beach
  const wanted = () => Town.pals.filter((q) => q.r && ((q.r.id === 'finlo' && S.finlo === 2) || (q.r.id === 'rory' && gigOn())));
  // every face and every glowing spot on the map: { id, at: where it is now, pic: what glows there, if anything, name, go: what you do there }
  const faces = () => {
    if (phase === 'open' || phase === 'decor') return [];
    const L = Town.pals.filter((b) => b.r).map((b) => ({ id: b.r.id, at: [b.x, b.z], b, name: b.r.name, pic: wanted().includes(b) && `folk:${b.r.id}:34` }));
    scopes().forEach(({x,z},i) => L.push({id:'scope'+i,at:[x,z],pic:'icon:star:26',name:'Telescope',fn:()=>reach(x,z,.65,Stargaze)}));
    if (Dig.at) L.push({ id: 'dig', at: Dig.at, pic: 'icon:spade:26', name: 'Dig here', fn:()=>{const spot=Dig.at;if(spot)reach(...spot,.7,()=>{if(spot===Dig.at && canWalk()) dig()})} });
    if (onCoast()) {
      const {note,pier}=Tides;
      if (Tides.waiting(S)) L.push({ id:'bottle', at:[note.x,note.z], pic:'gift:letter:32', name:'Message in a bottle', fn:()=>reach(note.x,note.z,.55,readBottle) });
      if (Tides.known(S)) L.push({ id:'caves', at:[pier.x,pier.z], pin:Tides.moor, up:1, pic:'icon:shell:32', name:'Boat to the sea caves', fn:()=>reach(pier.x,pier.z,.61,setSail,null,Tides.moor) });
    }
    if (stirs()) L.push({ id: 'wake', at: [-6.4, -16.6], pic: 'icon:shell:30', name: 'Something stirs in the bay', stop: 'beach', big: 1 });
    if (Gran.at) L.push({ id: 'gran', at: Gran.at, pic: 'folk:gran:34', name: 'Uncle Zak’s hidden recipe', fn: () => reach(...Gran.at, 0.7, granTin) });
    if (S.letter) {
      const b = Town.pals.find((q) => (q.r || q.k)?.id === S.letter.to);
      L.push({ id: 'letter', at: postTo(), b, pic: 'gift:letter:34', name: 'Your letter goes here', up: 1, stop: !b && KEEPERS.some((k) => k.id === S.letter.to) && MOVES[S.letter.to]?.house }); // a shopkeeper is behind the counter: to the door
    }
    return L;
  };
  // The portrait opens the journal. Only offer a visit if we know where
  // the speaker is, including owners working behind their shop counters.
  function friendRoute(id) {
    if (!canGo()) return null;
    const b = Town.pals.find(b => b.r?.id === id && !b.mine);
    if (b) return () => meet({ b, at: [b.x,b.z], story:true });
    const shop = Object.keys(Shops.THEMES).find(key => Shops.THEMES[key].who === id);
    const stop = shop && STOPS.find(s => s.id === shop);
    if (!stop || !stopUp(stop)) return null;
    return () => Shops.here(Town.you.x) && Town.host?.r?.id === id ? toHost() : doorway(1, shop, toHost);
  }
  function storyAction(r) {
    if (!storyDue(r)) return '';
    return friendRoute(r.id)
      ? `<button type="button" class="visitFriend" data-story="${r.id}" aria-label="Visit ${esc(r.name)}">Say hi ›</button>`
      : `<small class="due">${phase === 'open' ? 'After closing' : 'Story waiting'}</small>`;
  }
  // Tapped on the map: from far away you come out a few steps off, like at every other place there, and walk up the rest yourself
  function meet(q) {
    const y = Town.you;
    if (q.stop) return Town.travel(STOPS.find((s) => s.id === q.stop));
    const go = () => {
      const { b } = q;
      if (q.fn) q.fn();
      else if (b) reach(b.x, b.z, 1.7, () => (q.story ? Town.talk(b,true) : greets(b) ? Town.hello(b) : Town.talk(b)), b);
      else reach(q.at[0], q.at[1], 0.6);
    };
    if (!inside(y.x) && Math.hypot(q.at[0] - y.x, q.at[1] - y.z) < 12) return go();
    if (q.b) q.b.wait = Math.max(q.b.wait || 0, 8);
    // some way off, on the side the camera looks from, and only where a way leads on from there
    let at = null;
    for (const r of [4.5, 3.4, 6]) for (const a of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) {
      const x = q.at[0] + Math.sin(a) * r,
        z = q.at[1] + Math.cos(a) * r;
      if (at || !World.stands(x, z, 0.02) || World.wet(x, z)) continue;
      const end = Walk.path(x, z, q.at[0], q.at[1]).pop();
      if (end && Math.hypot(end[0] - q.at[0], end[1] - q.at[1]) < 1.6) at = [x, z];
    }
    at ||= World.collide(q.at[0], q.at[1] + 1.6);
    Town.travel({ at: [...at, Math.atan2(q.at[0] - at[0], q.at[1] - at[1])], then: () => later(0.25, go) });
  }
  // where you are on the map: indoors, that is at the door of the building
  const mapAt = () => {
    const y = Town.you,
      s = inside(y.x) && STOPS.find((s) => s.id === (Nest.here(y.x) ? 'home' : Shops.id));
    return s ? { x: s.at[0], z: s.at[1] } : y;
  };
  // A small sample from one level. Use the same ownership and access
  // rules as the shops, including things sold directly in Decorate.
  function comingUp() {
    if (!S.total && !S.vet) return '';
    const lv = coveLevel() + 1, list = [], used = new Set();
    for (const x of UNLOCKS) {
      if (x.lv !== lv || !knows(x) || !kitAvailable(x) || x.story || x.of) continue;
      if (x.page !== 'decor' && !shown2(x.page)) continue;
      const pic = picOf(x), kind = pic.split(':')[0];
      if (x.on ? S.things[x.id] || !x.cost :
          x.page === 'wear' ? S.clothes[x.id] :
          x.page === 'pets' ? S.pets[x.id] :
          x.page === 'staff' ? S.staff[x.id] :
          x.page === 'town' ? S.town[x.id] :
          x.page === 'house' ? NESTS[S.nest.size + 1]?.id !== x.id :
          TOOLS[x.id] ? toolStep(x.id)?.lv !== lv :
          kind === 'icon' ? S.own[x.id] || needs(x) :
          S[kind + 's']?.[x.id]) continue;
      const type = x.table || kind === 'seats' ? 'table' : x.kit ? 'kitchen' : x.page === 'decor' ? 'decor'
        : x.page === 'cafe' ? 'style' : x.page;
      list.push({x,pic,type});
    }
    const choices = [];
    // Let one useful change, a furnishing and a neighbour share the space.
    for (const type of ['staff','kitchen','decor','pets','town','style','wear','house','bait','table']) {
      const entry = list.find(a => a.type === type && !used.has(a.x.name));
      if (!entry) continue;
      used.add(entry.x.name);
      choices.push(entry);
      if (choices.length === (S.total < 3 ? 2 : 3)) break;
    }
    if (!choices.length) return '';
    return `<h3 class="sec">At level ${lv}</h3><div class="coming">${choices.map(({x,pic}) =>
      `<button class="tile" data-peek="${UNLOCKS.indexOf(x)}" aria-haspopup="dialog"><i data-i="${pic}:68"></i><b>${esc(x.name)}</b></button>`
    ).join('')}</div>`;
  }
  function taskButton(o) {
    const gather = o.gather, ready = o.achieved;
    const action = gather ? 'data-gather' : 'data-job-help aria-controls="taskHelp" aria-expanded="false"';
    const earn = ready ? 'Level points earned' : (gather ? num(Math.round(avg() * 3)) + ' coins + level points' : 'Earn points');
    const row = `<button class="aim taskAim" ${action}><i data-i="${o.i}:52"></i>
      <span><h3>${o.t}</h3>${barOf(o.v)}<small>${earn}</small></span>
      <b>${o.r}${gather ? '' : '<em aria-hidden="true">›</em>'}</b></button>`;
    if (gather) return row+'<p class="none">Tap to find fruit, shells or something else to gather.</p>';
    const precise = o.job === 'perfect' || o.job === 'flow';
    const how = precise
      ? `<div><b class="blue" aria-hidden="true">↻</b>Tap the blue hand or arrow.</div>
        <div><b class="gold" aria-hidden="true">↑</b>Tap gold to lift the dish.</div>
        <p>${Town.has('run') ? 'You cook. Your server can deliver.' : o.job === 'flow' ? `Cook ${o.target} in a row.` : 'Only dishes you cook count.'}</p>`
      : ready ? 'First orders served! Keep going or close when you’re ready.'
      : o.job === 'special' ? 'Serve today’s special to guests who order it.'
      : 'Tap the dish above a guest to cook it. It counts when you serve it.';
    return row + `<div id="taskHelp" hidden>${how}</div>`;
  }
  function levelBook() {
    const l = coveLevel(), exact = n => Math.floor(n || 0).toLocaleString('en'),
      next = l === LEVEL_MAX ? 'Top level' : `${exact(Math.ceil(XP_TO[l + 1] - S.xp))} points to level ${l + 1}`,
      found = Object.keys(S.finds).length,
      count = S.boxes + S.gold,
      record = (label, n) => `<li><span>${label}</span><b>${n}</b></li>`;
    const unlocked=[...new Set(UNLOCKS.filter(x=>x.lv===l&&knows(x)&&kitAvailable(x)).map(x=>x.name).filter(Boolean))];
    const gathered=Object.keys(FIND_NAMES).filter(k=>S.bag[k]>0);
    return `<details class="ledger"><summary><i data-i="icon:coin:24"></i><b>${exact(S.coins)}</b><span>${next}</span></summary>
      <p>Earn ${XP.serve} points per dish, plus ${XP.perfect} for “Just right”. Collecting, making friends and finishing goals all count.</p>
      ${unlocked.length?`<p><b>Level ${l}</b> · ${unlocked.map(esc).join(', ')}</p>`:''}
      ${gathered.length?`<p><b>In your basket</b> · ${gathered.map(k=>exact(S.bag[k])+' '+findName(k,S.bag[k])).join(', ')}</p>`:''}
      <ul>${record('Guests served', exact(S.served))}${record('Your “Just right” dishes', exact(S.perfect))}
        ${S.best ? record('Best day', exact(S.best) + ' coins') : ''}
        ${S.bestHand ? record('Most served by you in a day', exact(S.bestHand)) : ''}
        ${S.bestStreak ? record('Your longest streak', exact(S.bestStreak)) : ''}
        ${record('Recipes', owned().length)}
        ${found ? record('Seasonal finds', found + ' / ' + FINDS.length) : ''}
        ${Object.keys(S.fish).length ? record('Fish caught', Object.keys(S.fish).length + ' kinds') : ''}
        ${Object.keys(S.gems).length ? record('Treasures', Object.keys(S.gems).length) : ''}
      </ul></details>
      ${count > 0 ? `<button class="getParcels" data-page="today"><i data-i="icon:parcel:32"></i>${count} unopened ${count===1?'parcel':'parcels'} <b aria-hidden="true">›</b></button>` : ''}`;
  }
  function cookingHelp() {
    return `<details class="cookHelp"><summary><span>Starting prices</span><b>How to cook</b></summary>
      <div><i data-i="food:coffee:42"></i><p><b>Start</b> Tap the dish above your guest.</p></div>
      <div><b class="blue">↻</b><p><b>Tap blue</b> Tap the hand or the curved arrow over the pan.</p></div>
      <div><b class="gold">↑</b><p><b>Lift on gold</b> Tap the up arrow, then your guest. Blue and gold together earn “Just right”.</p></div>
      <div><i data-i="icon:sponge:40"></i><p><b>Make room</b> Tap the sponge to clean up.</p></div>
      <button class="aim" data-opt="easy" data-coach aria-pressed="${optOn('easy')}"><i data-i="icon:tray:38"></i><span><h3>Extra time</h3><small>More time to cook. Guests wait longer.</small></span><b>${Look.easy ? 'On' : 'Off'}</b></button>
    </details>`;
  }
  const taleWords = lines => lines.map(l => '<p>' + esc(l) + '</p>').join('');
  const postNotes = [
    'I saved you the stamp with the tiny lighthouse. Pell',
    'I took the long way home. The tide was out and I found a shell the size of my thumb. Pell',
    'Your window was all steamed up when I passed. It looked lovely in there. Pell'
  ];
  function starAlbum() {
    const found=SKY.filter(s=>S.stars[s.id]);
    if (!found.length) return '';
    const shape=s=>{
      const points=s.p.map(([x,y])=>[64+x*83,58+y*82]);
      const lines=s.l.map(([i,j])=>'<path d="M'+points[i]+' L'+points[j]+'"/>').join('');
      const dots=points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.8"/>').join('');
      return '<div><svg viewBox="0 0 128 116" stroke="#ffe9ab" fill="#fff">'+lines+dots+'</svg>'+esc(s.name)+'</div>';
    };
    return '<details class="letterBox"><summary>Star pictures · '+found.length+'</summary><div class="starAlbum">'+found.map(shape).join('')+'</div></details>';
  }
  function postShelf() {
    const notes = postNotes.filter((_,i)=>S.postNotes?.[i]);
    return notes.length ? '<details class="letterBox"><summary>Notes from Pell</summary>'+notes.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>' : '';
  }
  function storyShelf() {
    const read = Object.values(Tomorrow.BY).filter(q => S.next?.heard?.[q.who]);
    if (!read.length) return '';
    return `<details class="letterBox"><summary><i data-i="gift:letter:36"></i>Bedtime letters · ${read.length}</summary>
      ${read.map(q => `<details class="readStory"><summary><i data-i="folk:${q.who}:48"></i><span>${esc(q.name)}<small>${esc(whoIs(q.who))}</small></span></summary>${taleWords([...q.tell,...q.end])}</details>`).join('')}</details>`;
  }

  // Keep the actual button and the scroll position behind a short quote.
  // Only a second, deliberate press passes through the normal payment path.
  let quote = null, staffOrder = null;
  const exact = n => Math.round(n).toLocaleString('en');
  const effectOf = p => {
    const pct = Number((100 * p.each).toFixed(1));
    return ({
      coins: '+' + pct + '% meal bonus', guests: 'Guests arrive a little sooner (' + pct + '% less waiting)',
      xp: '+' + pct + '% level points', easy: '+' + (p.each * 2).toFixed(2) + ' seconds to collect a perfect dish',
      lucky: '+' + pct + ' percentage points for lucky guests'
    })[p.bonus] || 'About one extra ' + ({ ground: 'wild find', fruit: 'fruit', fish: 'fish' })[p.bonus] + ' every three times';
  };
  function previewOf(b) {
    const { train, build, up, seat } = b.dataset;
    if (seat) {
      const x = SEATS.find(x => x.n === +seat), m = x && biggerNow(x);
      if (!m || m.i !== +b.dataset.nth) return;
      return { title: x.name, pic: 'seats:' + seat + '.' + S.tset + '.' + S.cset + ':116', cost: m.cost, action: 'Buy',
        note: seat + ' seats for your cafe' };
    }
    if (train) {
      const s = STF[train], n = S.staff[train];
      if (!n || n >= 5 || !working(train)) return;
      const change = ROLES[s.role][2], rest = s.role !== 'keep' && (n === 1 || n > 2) ? ' · fewer breaks' : '';
      return { title: 'Train ' + s.name, pic: 'staff:' + train + ':100', cost: trainCost(s), action: 'Train',
        note: 'Skill ' + n + ' → ' + (n + 1) + ' · ' + change + rest, detail: 'Daily pay ' + exact(wageOf(s)) + ' → ' + exact(wageOf(s, n + 1)) + ' coins' + (S.dawn.crew[train] ? ' from now on' : '') };
    }
    if (build && page !== 'site') {
      const p = PROJECT[build], n = S.town[build] || 0;
      if (n >= 3) return;
      return { title: p.name, pic: 'site:' + p.id + (n + 1) + ':190', cost: p.stages[n], action: 'Build',
        note: 'Stage ' + (n + 1) + ' of 3', detail: effectOf(p) };
    }
    if (up && !S.own[up]) {
      const u = UPGRADES.find(x => x.id === up);
      if (!u) return;
      return { title: u.name, pic: u.table ? 'seats:1.' + S.tset + '.' + S.cset + ':116' : 'icon:u-' + up + ':104', cost: u.cost, action: 'Buy',
        note: u.table ? (u.out ? 'A table for the terrace' : 'One more table in your cafe') : u.note || 'Cafe upgrade',
        detail: u.kit && u.make === 1 ? machineNote(u) + '.' : '' };
    }
  }
  function clearQuote(focus = false) {
    if (!quote) return;
    const { box, panel, target } = quote;
    quote = null;
    box.remove();
    panel.inert = false;
    if (focus && target.isConnected) target.focus({ preventScroll: true });
  }
  function previewBenefit(x) {
    const before = GuestBook.current(S);
    const after = GuestBook.read(S, [...S.decor, { id:x.id }]);
    const wait = after.comfort - before.comfort, meals = after.atmosphere - before.atmosphere;
    const lines = [];
    if (wait > 0) lines.push(`Guests wait ${wait} second${wait === 1 ? '' : 's'} longer.`);
    if (meals > 0) lines.push(before.atmosphere ? `Meal bonus rises from ${before.atmosphere}% to ${after.atmosphere}%.` : `Meals earn ${meals}% more.`);
    return lines.join(' ') || 'A new look for your café.';
  }
  function peekAt(x) {
    const pic = picOf(x), kind = pic.split(':')[0];
    const looks = {
      wall:'New wallpaper for your café.', floor:'A new floor for your café.',
      cloth:'A tablecloth for your café tables.', bench:'A new finish for the counter.',
      cset:'Change the chairs at your tables.', tset:'Give your tables a new look.',
      seats:'Let more guests share one table.'
    };
    const tools = {
      tray:'Carry more plates at once.', axe:'Collect more wood from each log.',
      rod:'Catch more kinds of fish.', basket:'Bring back more from each pickup.',
      bait:'Tempt different fish to your line.'
    };
    const note = x.page === 'staff' ? ROLES[x.role][1]
      : x.page === 'town' ? effectOf(x)
      : x.page === 'pets' ? 'Take this ' + x.kind.toLowerCase() + ' along for a walk. ' + PERK[x.perk] + '.'
      : x.page === 'wear' ? 'Try it on at the tailor’s shop.'
      : x.page === 'house' ? x.on ? 'A new piece for your home.' : 'More space to decorate at home.'
      : x.page === 'decor' ? previewBenefit(x)
      : x.room ? 'Make space for a new layout in your café.'
      : x.table ? x.out ? 'A seat out on the terrace.' : 'A spare seat for a guest.'
      : x.charm ? 'Meal bonus +' + (8*x.charm) + '%.'
      : looks[kind] || tools[x.id] || x.note || 'A new look for your café.';
    const detail = x.page === 'staff' ? exact(wageOf(x)) + ' Cove Coins a day · No upfront fee'
      : x.page === 'decor' ? 'Decorate → Shop'
      : x.kit && x.make === 1 ? machineNote(x) : '';
    return { title:x.name, pic:pic+':142', note, detail, peek:x.lv };
  }
  function checkCost(target, info, tap) {
    const e = $('sheet'), panel = e.firstElementChild, box = document.createElement('section');
    box.id = 'checkCost';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'billTitle');
    const price = info.peek ? 0 : parts(info.cost).find(([k]) => k === 'coins')?.[1] || 0;
    if (info.peek) {
      box.classList.add('peek');
      box.innerHTML = `<article><i data-i="${info.pic}"></i><div class="peekText"><small>Level ${info.peek}</small>
        <h2 id="billTitle">${esc(info.title)}</h2><p>${esc(info.note)}</p>${info.detail ? '<b>'+esc(info.detail)+'</b>' : ''}</div>
        ${useBtn('data-back', 'Back')}</article>`;
    } else box.innerHTML = `<article><h2 id="billTitle">${esc(info.title)}</h2><i data-i="${info.pic}"></i>
      <p>${esc(info.note)}</p>${info.detail ? '<b>' + esc(info.detail) + '</b>' : ''}
      <p class="balance">Purse · ${exact(S.coins)} → ${exact(S.coins - price)} coins</p>
      <div>${useBtn('data-back', 'Back')}${buyBtn(info.cost, 'data-accept', info.action + ' ')}</div></article>`;
    panel.inert = true;
    e.append(box);
    icons(box);
    quote = { target, panel, box, x: tap.clientX, y: tap.clientY, at: performance.now(), key: info.peek ? null : JSON.stringify([info, parts(info.cost)]) };
    box.onkeydown = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); clearQuote(true); } };
    box.querySelector('[data-back]').focus({ preventScroll: true });
    $('guide').hidden = true;
    $('toast').classList.remove('on');
    Sound.play('tap');
  }
  const STAFF_HELP = {
    run: 'Leave a dish on the counter. Your server will take it to the table.',
    cook: 'Your cook starts each order. Pick it up at the counter or let your server take it.',
    clean: 'Your cleaner wipes tables, mops up spills and empties the bin. You can help too.',
    keep: 'Each skill point adds 14% to your jar while you’re away, up to 70%. Keepers get a full day’s pay.',
  };
  const firstHire = () => !Object.keys(S.staff).length && open(STF.pip);
  function hiringGuide() {
    const pay = exact(wageOf(STF.pip));
    return `<details class="staffGuide hiring" ${S.saw.hiring ? '' : 'open'}><summary>Your first helper</summary>
      <p>Pip serves while you cook. No upfront fee.</p>
      <p><b>${pay} Cove Coins a day</b> from the till at bedtime. Short shifts cost less.</p>
      <button class="mineLink" style="min-height:44px;margin-bottom:8px" data-show-pip>Show Pip ↓</button></details>`;
  }
  function staffGuide(first) {
    const roles = Object.keys(STAFF_HELP).filter(k => STAFF.some(s => s.role === k && S.staff[s.id]));
    if (!roles.length) return '';
    const hire = first && STAFF.find(s => s.role === first && S.staff[s.id]);
    return `<details class="staffGuide" ${first ? 'open' : ''}><summary>${first ? 'Meet your ' + ROLES[first][0].toLowerCase() : 'How staff work'}</summary>
      ${hire ? `<p><b>${hire.name} · ${exact(wageOf(hire))} Cove Coins a day</b></p><p>${STAFF_HELP[first]}</p>` : roles.map(k => `<p><b>${ROLES[k][0]}</b> · ${STAFF_HELP[k]}</p>`).join('')}
      ${hire ? '' : `<p>When you help cook or serve, you earn an extra 8% of that dish’s base price. Short shifts cost less. Your savings are safe. You and up to three helpers share tips equally. With a larger team, you keep a quarter.</p>
      <p>Tap Rest to give someone time off, then Back to work when you need them. Training raises their skill and daily pay.</p>`}</details>`;
  }
  function staffPlan(role) {
    const tips = staffGuide(role);
    return role ? tips + shiftLine() : shiftLine() + tips;
  }
  function staffCard(s) {
    const k = S.staff[s.id], active = k && working(s.id), locked = !k && !open(s),
      [role, job] = ROLES[s.role], skill = k || s.skill,
      pauses = ['Up to 3 breaks a day', 'Up to 2 breaks a day', 'Up to 2 breaks a day', 'Up to 1 break a day', 'Occasional break'][skill - 1],
      action = !k ? offer(s, `data-hire="${s.id}"`, Object.keys(s.cost).length ? 'Hire · One-time fee ' : 'Hire · ' + exact(wageOf(s)) + ' coins a day')
        : !active ? useBtn(`data-shift="${s.id}"`, 'Back to work')
        : (k < 5 ? buyBtn(trainCost(s), `data-train="${s.id}"`, 'Train ') : '') + useBtn(`data-rest="${s.id}"`, 'Rest');
    return tile(`staff:${s.id}:104`, s.name,
      `<small class="job">${role}${k ? active ? ' · On shift' : ' · Off duty' : ''}</small>
       <b class="dailyPay">${exact(wageOf(s))} coins a day</b>
       ${!k && !locked && !Object.keys(s.cost).length ? '<small class="hireNote">No upfront fee.</small>' : ''}
       ${locked ? '' : `<p class="does">${job}</p>
       <div class="staffSkill">${starRow(skill, 'skill')}${s.role === 'keep' ? '' : `<small>${pauses}</small>`}</div>`}`,
      `<div class="staffActions">${action}</div>`, active ? 'on' : locked ? 'locked' : '');
  }
  function staffCards() {
    const cards = soon(STAFF, 2, s => S.staff[s.id]);
    // Reopen on the people you can manage, then leave every button in place while editing.
    if (!staffOrder) {
      const group = s => !S.staff[s.id] ? 2 : working(s.id) ? 0 : 1;
      staffOrder = cards.slice().sort((a,b) => group(a) - group(b)).map(s => s.id);
    }
    for (const s of cards) if (!staffOrder.includes(s.id)) staffOrder.push(s.id);
    return cards.sort((a,b) => staffOrder.indexOf(a.id) - staffOrder.indexOf(b.id));
  }
  const PAGES = {
    map: () => [
      'Town',
      `<div id="mapBox"><canvas id="mapC" role="img" aria-label="Map of the cove"></canvas>${Object.entries(MOVES).filter(([id,m])=>S.here[id] && REG[id] && World.PLACES[m.house] && !STOPS.some(t=>t.id===m.house)).map(([id,m])=>{const [x,y]=onMap(...World.PLACES[m.house]);return `<button data-resident="${id}" aria-label="${esc(REG[id].name)}’s home" style="left:${x*100}%;top:${y*100}%"></button>`}).join('')}${PROJECTS.filter(p=>S.town[p.id]||Projects.opened(p.id)).map(p=>{const [x,y]=onMap(...window.projectMapPoint(p));return `<button data-landmark="${p.id}" aria-label="${esc(p.name)}" style="left:${x*100}%;top:${y*100}%"></button>`}).join('')}${STOPS.filter(stopUp).map((p) => {
        const at = World.PLACES[p.id] || p.at,
          [x, y] = onMap(at[0], at[1]);
        return `<button data-go="${p.id}" class="${navDot[p.page] ? 'dot' : ''}" style="left:${x * 100}%;top:${y * 100}%"><span>${{ cafe: 'Cafe', board: 'Notices', post: 'Post', beach: 'Beach', light: 'Lighthouse', bait: 'Bait shop', cot1: 'Pets', cot2: 'Décor', field: 'Flowers', quay: 'Quay' }[p.id] || p.name}</span></button>`;
      }).join('')}${faces().map((q) => {
        const [x, y] = onMap(...(q.pin||q.at));
        return `<button data-face="${q.id}" class="face${q.pic ? ' glint' : ''}${q.big ? ' big' : ''}" aria-label="${q.name}" style="left:${x * 100}%;top:${q.up ? `calc(${y * 100}% - 26px)` : y * 100 + '%'}">${q.id.startsWith('scope') ? '<span aria-hidden="true" class="scopePin">🔭</span>' : q.pic ? `<i data-i="${q.pic}"></i>` : ''}${q.big ? `<span>${q.name}</span>` : ''}</button>`;
      }).join('')}${[['beach', -7, -33, 'Island · visit the beach'], ['quay', 6, -33.5, 'Boat · visit the quay']].map(([id,x,z,label]) => {
        const [u, v] = onMap(x,z);
        return `<button data-water="${id}" aria-label="${label}" style="left:${u * 100}%;top:${v * 100}%"></button>`;
      }).join('')}</div>`,
    ],
    goals: () => [
      `Cove level ${coveLevel()}`,
      barOf(levelPart(), 'big') + levelBook() +
        goals()
          .map((o) => o.job ? taskButton(o) : `<button class="aim ${o.done ? 'done' : ''}" ${o.tend ? 'data-tend' : o.cook && phase === 'morning' ? 'data-cook' : o.shop ? `data-shop="${o.shop}"` : o.page ? `data-page="${o.page}"` : 'data-shut'}${o.id ? ` data-seek="${o.id}"` : ''}><i data-i="${o.i}:52"></i><span><h3>${o.t}</h3>${barOf(o.v)}</span><b>${o.r}</b></button>`)
          .join('') +
        comingUp(),
    ],
    town: () => {
      const stage = (p) => S.town[p.id] || 0,
        cost = (p) => p.stages[Math.min(2, stage(p))];
      return [
        'Town projects',
        `<div class="tiles">${soon(PROJECTS, 3, (p) => stage(p) > 2, cost)
          .map((p) => tile(`icon:p-${p.id}:92`, p.name, open(p) ? `<small>${stage(p)<3 ? effectOf(p) : p.note}</small>${dots(stage(p), 3)}` : '', stage(p) > 2 ? onNow('Finished') : offer(p, `data-build="${p.id}"`, '', cost(p)), open(p) ? '' : 'locked'))
          .join('')}</div>`,
      ];
    },
    // one town project, opened at its sign: how it will look, what it takes, one button
    site: (id) => {
      const p = PROJECTS.find((p) => p.id === id),
        n = Math.min(2, S.town[id] || 0);
      if(S.town[id]>=3)return [p.name,`<i data-i="site:${id}3:300"></i>${dots(3,3)}<p class="none">Complete · ${p.note}</p>`];
      return [p.name, `<i data-i="site:${id}${n + 1}:300"></i>${dots(n, 3)}<small>Build stage ${n + 1} of 3 · ${effectOf(p)}</small>${buyBtn(p.stages[n], `data-build="${id}"`, canPay(p.stages[n]) ? 'Build ' : '')}`];
    },
    menu: () => [
      'Recipes',
      swapIn ? swapChoices(swapIn) : `${cookingHelp()}<div class="pick four menu">${Array.from({ length: MENU_MAX }, (_, i) => {
        const d = D[S.menu[i]];
        return d ? `<button data-unserve="${d.id}" aria-expanded="${inspecting === d.id}" aria-label="Details: ${d.name}"><i data-i="food:${d.id}:66"></i><span><i data-i="icon:coin:18"></i>${num(menuCoins(d.id))}</span></button>` : '<button data-fill aria-label="Add a dish"><b>+</b></button>';
      }).join('')}</div>${inspecting && S.menu.includes(inspecting) ? `<div class="inspectDish"><span><b>${esc(D[inspecting].name)}</b><small>From ${exact(menuCoins(inspecting))} · Just right ${exact(menuCoins(inspecting, 2))}</small><small>${popular(D[inspecting]) ? 'Popular today. ' : ''}Before streaks and tips. Serve three different dishes. From the third kind on, earn 6% extra before tips.</small></span>${S.menu.length > 1 ? `<button data-remove-dish="${inspecting}">Take off</button>` : '<small>Keep one dish on</small>'}</div>` : ''}${studyRow()}${learnList()}${recipeTiles(
        'Your recipes · ' + DISHES.filter(d=>S.dish[d.id]).length + '/' + DISHES.length,
        DISHES.filter((d) => S.dish[d.id]).reverse(),
        (d) => {
          const n = stars(d.id),
            from = STAR_AT[n - 1] || 0;
          return tile(`food:${d.id}:100`, d.name, starRow(n) + (n < 5 ? barOf(((S.made[d.id] || 0) - from) / (STAR_AT[n] - from)) : ''), `<span class="worth"><i data-i="icon:coin:22"></i>${num(menuCoins(d.id))}</span>${menuBtn(d.id)}`, S.menu.includes(d.id) ? 'on' : '');
        },
      )}${specialTiles()}${bookLink()}${S.gran.clue < 0 ? '' : `<h3 class="sec">Uncle Zak’s recipes</h3><div class="tiles">${GRANS.map((d, i) => (S.gran.found[i] ? tile(`food:${d.id}:100`, d.name, `<small>${Gran.PAGES[i].note}</small>${starRow(stars(d.id))}`, `<span class="worth"><i data-i="icon:coin:22"></i>${num(menuCoins(d.id))}</span>${menuBtn(d.id)}`, S.menu.includes(d.id) ? 'on' : '') : tile(`icon:s-${d.season}:84`, 'Still hidden', i === S.gran.clue ? `<small>${Gran.PAGES[i].where}</small>` : '', '', 'locked'))).join('')}</div>`}`,
    ],
    // one stand of a shop, beside the room
    shelf: (id) => {
      if (typeof id === 'string') (shelfOn = id), (furnitureDisplay = null), markNew(id);
      Shops.deals && (Shops.deals[shelfOn] = false);
      seen(onSale(shelfOn));
      return [Shops.stands.find((s) => s.id === shelfOn)?.word || 'Shelf', (dealNow()?'<p class="dealNote">♥ Friend price · '+Math.round(100*dealNow())+'% off coins</p>':'') + SHELF[shelfOn]().replace(/^<div class="tiles "><\/div>$/, '<p class="none">You have them all!</p>')];
    },
    // the look of your cafe: everything that is yours already
    cafe: () => [
      'Your cafe',
      `<div class="row">${roomBtn()}${toShop('work', 'Furniture', 'icon:u-table2')}${toShop('cot2', 'Décor', 'wall:rose')}</div>` +
        [['Tables', TABLES, 'tset'], ['Chairs', CHAIRS, 'cset'], ['Tablecloths', CLOTHS, 'cloth'], ['Wallpaper', WALLS, 'wall'], ['Floors', FLOORS, 'floor'], ['Counters', COUNTERS, 'bench']].map(([t, L, k]) => part(t, L.filter((c) => S[k + 's'][c.id]).map(LOOK3[k]), 'three')).join(''),
    ],
    // your own house: what is on the shelves, walls and floors (whatever you own for the cafe is yours here too)
    home: () => [
      'Your home',
      `${Nest.here(Town.you?.x) ? '' : '<button class="go" data-go="home">Go home</button>'}${S.finlo>2||Object.keys(S.fish).length?'<button class="getParcels" data-page="finds"><i data-i="icon:fish:32"></i>Fish and keepsakes <b>›</b></button>':''}${bookLink()}${postShelf()}${storyShelf()}<h3 class="sec"><i data-i="icon:gem:26"></i>Treasures <em>${Object.keys(S.gems).length}</em></h3>${Nest.here(Town.you?.x) ? `<p class="none">${KEEP}.</p>` : ''}${Object.keys(S.gems).length ? box(Object.keys(S.gems).filter((id) => Treasure.BY[id]).reverse().map((id) => tile(`gem:${id}:84`, Treasure.BY[id].name, `<small class="gemReason">${gemReason(Treasure.BY[id])}</small><button class="gemView" data-keepsake="${id}" aria-label="Look at ${esc(Treasure.BY[id].name)}"></button>`)), 'three') : '<p class="none">Nothing yet. They turn up where you least expect them.</p>'}<h3 class="sec">Places to look</h3>${TREASURE_SETS.map((s) => `<div class="aim set"><i data-i="${s.pic}:40"></i><span><h3>${s.how}</h3></span>${haveOf(s.id) === gemsOf(s.id).length ? '<b>All found!</b>' : ''}</div>`).join('')}${roomBtn()}`,
    ],
    finishes: () => ['Walls and floors', [['Wallpaper', WALLS, 'wall'], ['Floors', FLOORS, 'floor']].map(([title, items, key]) =>
      part(title, items.filter(x => S[key + 's'][x.id] || open(x)).map(LOOK3[key]), 'three')).join('')],
    nestlook: () => ['Walls and floor', papers()],
    // your tackle: the contest while it is on, what you caught, the bait on the hook
    bait: () => [
      'Fishing',
      `${ranksRow()}${loanNote()}${creelRow()}${toShop(creelOf().length ? 'bait.sell' : 'bait', creelOf().length ? 'Sell at the bait shop' : 'Bait shop', 'icon:t-rod')}` + part('Bait', TOOLS.bait.names.map((n, i) => (S.tool.bait > i ? GOODS.bait(n, i) : '')).filter(Boolean)),
    ],
    decor: () => ['Decor', `<div class="row">${roomBtn()}${toShop('cot2', 'Décor shop', 'decor:armchair')}</div>` + (DECOR.some((x) => S.things[x.id]) ? groups(SORTS.all, DECOR.filter((x) => S.things[x.id]), GOODS.thing, 'three') : '<p class="none">Nothing yet</p>')],
    // the wardrobe at home, the only place to change: you stand beside the sheet and turn to the camera
    wear: () => [
      'Wardrobe',
      `<div class="slots">${Object.entries(SLOTS)
        .map(([k, n]) => `<button data-slot="${k}" aria-pressed="${k === wearSlot}"><i data-i="wear:${S[k] || { hat: 'kerchief', feet: 'wellies', back: 'hamper', face: 'specs' }[k]}:46"></i>${n}</button>`)
        .join('')}</div>${box(CLOTHES.filter((c) => c.slot === wearSlot && S.clothes[c.id]).map(GOODS.wear), 'three') || ''}${CLOTHES.some((c) => c.slot === wearSlot && S.clothes[c.id]) ? '' : `<p class="none">${stopUp(STOPS.find((s) => s.id === 'tailor')) ? 'Mabel sells these' : coveLevel()<MOVES.mabel.lv ? 'Mabel can move in from level '+MOVES.mabel.lv+'.' : 'More outfits when Mabel opens the tailor shop.'}</p>`}`,
    ],
    pets: () => ['Pets', toShop('cot1.pets', 'Pet shop', 'pet:pup') + (S.pet ? box(PETS.filter((p) => S.pets[p.id]).map(GOODS.pet)) : '<p class="none">No pets yet</p>')],
    // what your pets have: food, toys, clothes and beds
    petshop: (arg) => {
      const c = S.care;
      if (arg === 'dress') return [
        'Pet clothes',
        `<div data-wardrobe>${outfitPreview(true)}${box(PET_WEAR.filter(x => c.wear[x.id]).map(GOODS.care('wear')), 'three')}</div>`,
      ];
      return [
        'Pet things',
        toShop('cot1.food', 'Pet shop', 'care:kib') +
          part('Food', PET_FOOD.filter((x) => c.food[x.id] > 0).map((x) => tile(`care:${x.id}:84`, x.name, `<small>${c.food[x.id]} left</small>`)), 'three') +
          part('Toys', PET_TOYS.filter((x) => c.toys[x.id]).map(GOODS.care('toys')), 'three') +
          part('Clothes', PET_WEAR.filter((x) => c.wear[x.id]).map(GOODS.care('wear')), 'three') +
          part('Beds', PET_BEDS.filter((x) => c.beds[x.id]).map(GOODS.care('beds')), 'three'),
      ];
    },
    staff: (arg) => [
      'Staff',
      `${firstHire() ? hiringGuide() : staffUp() ? staffPlan(arg?.role) : '<p class="none">Hire staff from level 5. Wages come from the till at bedtime.</p>'}<div class="tiles workers">${staffCards().map(staffCard).join('')}</div>`,
    ],
    pals: (id) => {
      const r = REG[id];
      if (r) {
        // one friend: the four keepsakes of their story
        const k = S.told[id] || 0;
        return [
          r.name,
          `<div class="pal"><i data-i="folk:${id}:128"></i><div><h2>${r.name}</h2><small>${r.role}</small><div class="hearts" aria-label="${k} of 4 hearts">${'♥'.repeat(k)}<s>${'♥'.repeat(4-k)}</s></div></div></div>${Journal.page(S,r,D,esc,tasteOf)}<div class="facts"><p><i data-i="${BONDS[id].item ? 'icon:' + itemPic(BONDS[id].item, S.season) : w0(BONDS[id])}:40"></i>${BONDS[id].tip}</p><p><i data-i="icon:star:40"></i>${BONDS[id].bonus==='deal' ? `Shop discount · ${Math.round(100*BONDS[id].each*(S.told[id]||0))}% off` : PERK[BONDS[id].bonus]}</p>${S.met[id] ? `<p><i data-i="icon:cup:40"></i>Often comes in at about ${hourOf(id)}</p>${friendChat(id)}` : ''}${Object.keys(bondOf(id).knows).length ? `<p class="knows">${PRESENTS.filter((g) => g.id in S.bond[id].knows).map((g) => `<span class="pal-gift"><i data-i="gift:${g.id}:44"></i><b>${g.name}<small>${tasteOf(S.bond[id].knows[g.id])}</small></b></span>`).join('')}</p>` : ''}</div><div class="tiles">${r.ch
            .map((c, i) => (i < k ? `<div class="tile"><i data-i="icon:m-${c.pic}:76"></i><p>${esc(c.memo)}</p></div>` : `<div class="tile empty"><i data-i="icon:heart:34"></i>${i === k ? (storyDue(r) ? '<small>Story ready</small>' : barOf((S.pts[id] || 0) / STEPS[k])) + storyAction(r) : ''}</div>`))
            .join('')}</div>`,
        ];
      }
      return [
        'Friends',
        `${cafeJournal()}<div class="tiles">${FRIENDS.filter((r, i) => (r.own ? known(r) : S.met[r.id] || i < REGULARS.filter((q) => S.met[q.id]).length + 2))
          .sort((a, b) => !!known(b) - !!known(a) || a.lv - b.lv)
          .map((r) => {
            const k = S.told[r.id] || 0;
            if (!known(r)) return tile(`folk:${r.id}:104`, '?', '', `<span class="lock">${open(r) ? 'Soon' : 'Level ' + r.lv}</span>`, 'locked');
            return `<div class="tile friendCard"><button type="button" data-pal="${r.id}" aria-label="Open ${esc(r.name)}’s journal"><i data-i="folk:${r.id}:104"></i><h3>${r.name}</h3><span class="hearts" aria-label="${k} of 4">${'♥'.repeat(k)}<s>${'♥'.repeat(4-k)}</s></span>${k < 4 ? (storyDue(r) ? '<small>Story ready</small>' : barOf((S.pts[r.id] || 0) / STEPS[k])) : ''}</button>${storyAction(r)}</div>`;
          })
          .join('')}</div>`,
      ];
    },
    keepsake: id=>{const t=Treasure.BY[id]; return [t.name,`<div class="gemLarge"><i data-i="gem:${id}:168"></i><p>${gemReason(t)}</p><button class="buy alt" data-page="home">Back to treasures</button></div>`]},
    finds: () => [
      'Keepsakes',
      `${starAlbum()}${JUNK.some(j=>S.junk[j.id])?'<details class="fieldNotes"><summary>Odd catches · '+JUNK.filter(j=>S.junk[j.id]).length+' of '+JUNK.length+'</summary>'+JUNK.filter(j=>S.junk[j.id]).map(j=>'<p><i data-i="fish:'+j.id+':44"></i> '+j.name+' · '+j.say+'</p>').join('')+'</details>':''}<h3 class="sec"><i data-i="icon:fish:26"></i>Fish<em>${FISH.filter((f) => S.fish[f.id]).length} of ${FISH.length}</em></h3><div class="tiles three">${FISH.map((f) => {
        const o = S.fish[f.id];
        // a silhouette and the sky it likes
        return tile(`fish:${f.id}:84`, o ? f.name : '?', o ? `<small>${o.best} cm</small>` : `<span class="when"><i data-i="icon:${{ night: 'moon', rain: 'w-rain', warm: 's-3', winter: 's-1', autumn: 's-0' }[f.when] || (f.rare ? 'star' : f.sea ? 'wave' : 'reed')}:26"></i></span>`, '', o ? (f.rare ? 'on' : '') : 'locked');
      }).join('')}</div>` + SEASONS.map((s, n) => {
        const L = FINDS.filter((f) => f.s === n),
          all = L.every((f) => S.finds[f.id]);
        return `<h3 class="sec"><i data-i="icon:s-${n}:26"></i>${s.name}${all ? '<em>Complete</em>' : ''}</h3><div class="tiles three">${L.map((f) => tile(`find:${f.id}:64`, S.finds[f.id] ? f.name : '?', '', '', S.finds[f.id] ? '' : 'locked')).join('')}</div>`;
      }).join(''),
    ],
    notices: () => ['Notices', '<div class="tiles">' +
      tile('icon:parcel:68','Tide gift',giftDue() ? 'Ready to collect' : 'Back tomorrow',useBtn('data-page="today"', 'Gifts')) +
      tile('icon:cup:68','Café jobs',staffUp() ? 'Find a helping hand' : 'From level 5',staffUp() ? useBtn('data-page="staff"', 'Staff') : '') + '</div>'],
    today: (won) => {
      const n = S.gift.n % 7,
        due = giftDue(),
        box = S.boxes + S.gold,
        face = (g) => `icon:${g.k === 'coins' ? 'coin' : g.k === 'find' ? 'star' : 'parcel'}`;
      return [
        'Gifts',
        `<div class="tiles">${tile('icon:parcel:92',
           'Parcels', '', box ? `<button class="buy" data-box>Open ${box}</button>` : '<span class="lock">No parcels left</span>', S.gold ? 'on' : '')}${tile(face(GIFTS[n]) + ':92', 'Tide gift', '<small>One per real day. Miss a day? You keep your place.</small>', due ? '<button class="buy" data-gift>Collect</button>' : '<span class="lock">Next real day</span>')}</div>${winCard(won)}${box && whyList() ? `<h3 class="sec">What you earned them for</h3><ul class="why">${whyList()}</ul>` : ''}
        <div class="gift">${GIFTS.map((g, i) => `<div class="${i < n ? 'got' : i === n && due ? 'now' : ''}"><i data-i="${face(g)}:${i === 6 ? 32 : 26}"></i>${i + 1}</div>`).join('')}</div>${far()}`,
      ];
    },
    set: () => {
      const { se, season, now, note } = almanac(), next = SEASONS[(se + 1) % SEASONS.length],
        year = S.year + 1 - (S.paintSeason === SEASONS.length - 1 && S.season === 0 ? 1 : 0);
      return [season.name,
        `<div class="cal"><div class="dayInfo" role="status">${note}</div>${coastOpen() ? Tides.calendar(S,tideHour()) : ''}<div class="days">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((c) => '<b>' + c + '</b>').join('')}</div><div class="grid">${Array.from({ length: DAYS_PER_SEASON }, (_, i) => {
          const { fest, events, pic, headline } = almanac(i);
          return `<button data-date="${i}" class="${i < now ? 'past' : i === now ? 'today' : ''}${fest ? ' fest' : events.length ? ' comp' : ''}" aria-label="${esc(headline)}" aria-pressed="${i === now}"><span>${i + 1}</span>${pic ? '<i data-i="icon:' + pic + ':28"></i>' : ''}</button>`;
        }).join('')}</div><p><i data-i="icon:star:24"></i>${season.fest} · ${season.name} ${DAYS_PER_SEASON}</p><p><i data-i="icon:s-${(se + 1) % SEASONS.length}:24"></i>${next.name==='Winter'?'Winter snow arrives after':next.name+' starts after'} ${season.name} ${DAYS_PER_SEASON}.<em>Year ${year}</em></p>
        ${S.finlo > 2 ? '<p><i data-i="icon:fish:24"></i>Fishing contest</p>' : ''}${gigDay(GIG_DAY) ? '<p><i data-i="icon:emo-note:24"></i>Concert night</p>' : ''}${Eclipse.day(se, Eclipse.DAY) ? '<p><i data-i="icon:eclipse:24"></i>Solar eclipse at noon</p>' : ''}</div>`,
      ];
    },
    opt: () => [
      'Settings',
      `<div class="opts"><details class="fieldNotes"><summary>How to play</summary>
        <p><b>Getting around</b> Tap where you want to go. If you lose your way, open the map.</p>
        <p><b>Cooking</b> Tap a guest’s dish to start. Tap the blue arrow to cook, then the gold arrow to lift. Tap the guest to serve and the sponge to clean up.</p>
        <p><b>Take your time</b> Turn on Extra time for a gentler shift. Tap Close to finish. Sleep at home from 6:40 pm or tap Bed when it appears. At bedtime, wages come out first. The rest goes into your purse.</p>
        <p><b>Out for a walk</b> Pick up supplies for cooking and building along the paths. Tap the day to see what’s coming up. In Goals, tap your level to check your basket.</p>
        ${S.total>0?'<p><b>Shopping</b> A pink heart means a friend has lowered the price for you.</p><p><b>Decorating</b> Tap furniture to move it or a machine to paint it. The counter, iron stove and gramophone stay put. Set ornaments on a shelf or table from your furniture box.</p>':''}
        ${S.snap.got?'<p><b>Pictures</b> Tap the camera while exploring. Pick a pose. The buttons won’t show in the photo.</p>':''}
        ${Object.keys(S.staff).length?'<p><b>Helping hands</b> Open Staff to see jobs and wages. Tap Rest to give someone time off. You can still help out.</p>':''}
      </details>${preferences()}
      ${!Pace.fire && Pace.rate() ? `<p class="none">Frames per second: ${Pace.rate()}${Pace.why() ? `. ${Pace.why()}.` : ''}</p>` : ''}
      <h3 class="sec">Your cafe</h3><label for="nm">Cafe name</label><div class="named"><input id="nm" readonly maxlength="20" autocomplete="off" value="${esc(S.name)}"><button class="buy alt" data-name>Edit</button></div>
      <h3 class="sec">Save code</h3><p class="none">Move your café to another phone or browser.</p>
      <button class="buy" data-copy>Copy my save code</button><button class="buy alt" data-paste>Use a save code</button>
      <h3 class="sec">Saved copies</h3><p class="none">${cloudReady ? 'Your game also saves to your Claude account.' : Code.forgets() ? 'This browser might not keep your save when you close it.' : 'Your game saves on this device.'}</p>
      ${Copies.list().map((c, i) => `<div class="copy"><span><b>${esc(c.name)}, day ${c.day}</b><small>${copyLabel(c)}</small></span><button class="buy alt" data-back="${i}">Go back</button></div>`).join('')}
      <button class="buy" data-keep>Keep a copy now</button>
      <claude-share></claude-share><button class="plain" data-reset>Start over</button></div>`,
    ],
  };
  let page = null,
    sheetAt = 0,
    scrolls = {};
  let goalsReadyAt = 0;
  function sheet(id, arg) {
    if (id !== 'shelf' && (id !== 'petshop' || arg === 'all')) petFitting = null;
    clearQuote();
    if (id !== 'staff' || page !== 'staff') staffOrder = null;
    const e = $('sheet'),
      old = page === id && !e.hidden ? e.querySelector('main')?.scrollTop : null,
      inBag = BAG.some((g) => g[0] === id),
      group = ROOMS.find((g) => g[id]);
    if (e.hidden) {
      sheetAt = performance.now();
      $('toast').classList.remove('on'); // old news must not lie over the page
      Sound.play('open');
    }
    if (fitting && (id !== 'shelf' || arg || fitting.slot !== shelfOn)) fitClothes(null);
    if (id !== 'menu') swapIn = inspecting = null; // looked elsewhere: the swap is off
    page = id;
    sheetOn = true;
    e.inert = false;
    syncBehind();
    $('guide').hidden = true;
    if (OWN.includes(id)) nav(), seen(payable[id] || []);
    // The map always opens in the same place.
    if (ROOMS[0][id] && (id !== 'staff' || staffUp())) lastCafe = id;
    if (id === 'opt') Code.make();
    // Keep the selected pet's wardrobe open after changing an outfit.
    if (id === 'petshop' && arg == null && old != null && e.querySelector('[data-wardrobe]')) arg = 'dress';
    const [t, h] = PAGES[id](arg);
    if (id === 'staff' && firstHire() && !S.saw.hiring) {
      S.saw.hiring = 1;
      save();
    }
    if (!trying()) tryNone();
    const bag = inBagNow();
    if (e.hidden || !e.firstChild || e.dataset.n != bag.length) {
      e.hidden = false;
      e.dataset.n = bag.length;
      e.innerHTML = `<div><header></header><main></main><footer>${bag.map(([k, n, i]) => `<button data-page="${k}"><i data-i="${i}:34"></i>${n}</button>`).join('')}<button class="x"><i data-i="icon:close:34"></i>Close</button></footer></div>`;
      icons(e.querySelector('footer'));
    }
    e.setAttribute('aria-label', t);
    e.firstChild.style.transform = '';
    e.dataset.p = id;
    // Keep the balance on the same panel as the prices, including in landscape.
    let wallet = e.querySelector('footer .shopBalance');
    if (id === 'shelf') {
      if (!wallet) {
        wallet = document.createElement('span');
        wallet.className = 'shopBalance';
        wallet.innerHTML = '<i data-i="icon:coin:22"></i><b></b>';
        e.querySelector('footer .x').before(wallet);
        icons(wallet);
      }
      wallet.setAttribute('aria-label', S.coins.toLocaleString() + (S.coins === 1 ? ' Cove Coin' : ' Cove Coins'));
      wallet.querySelector('b').textContent = exact(S.coins);
    } else wallet?.remove();
    e.classList.toggle('bagged', inBag);
    e.classList.toggle('low', id === 'shelf' || id === 'wear' || id === 'nestlook' || id === 'finishes' || id === 'cafe');
    e.classList.toggle('right', id === 'shelf' && Shops.stands.find((s) => s.id === shelfOn)?.x < 0);
    nav();
    e.querySelectorAll('footer [data-page]').forEach((b) => {
      const k = b.dataset.page;
      b.setAttribute('aria-pressed', k === id);
      b.classList.toggle('dot', k !== id && ((navDot[k] && OWN.includes(k)) || (k === 'map' && navDot.today))); // parcels wait at the post office
    });
    const top = e.querySelector('header'),
      m = e.querySelector('main');
    top.innerHTML =
      '<u></u>' +
      (group && !(id === 'petshop' && arg === 'dress') && !(id === 'pals' && REG[arg]) && !(id === 'menu' && !staffUp() && (phase === 'open' || !S.total))
        ? `<div class="tabs">${Object.entries(group)
            .filter(([k]) => shown2(k) && (k !== 'staff' || id === 'staff' || staffUp()))
            .map(([k, n]) => `<button data-page="${k}" aria-pressed="${k === id}"${k !== id && OWN.includes(k) && navDot[k] ? ' class="dot"' : ''}>${n}</button>`)
            .join('')}${id in ROOMS[0] && phase !== 'open' && cafeDecorReady() ? '<button data-decorate="cafe">Decorate</button>' : ''}</div>`
        : id === 'set' ? `<div class="almanacHead"><h2>${t}</h2><button data-page="opt"><i data-i="icon:cog:27"></i>Settings</button></div>`
        : REG[arg] ? '<div class="tabs"><button data-page="pals"><b aria-hidden="true">‹</b> Friends</button></div>' 
        : `<h2>${t}</h2>`) +
      (inBag ? '<button class="x" aria-label="Close"><i data-i="icon:close:30"></i></button>' : '') +
      (SELLS.includes(id) && !(id === 'menu' && swapIn) ? `<div class="bag">${(id === 'menu' ? ['coins', ...Object.keys(FIND_NAMES).filter(k => have(k) > 0)] : ['coins']).map(k => `<span aria-label="${num(have(k))} ${k === 'coins' ? (have(k) === 1 ? 'Cove Coin' : 'Cove Coins') : findName(k, have(k))}"><i data-i="icon:${k === 'coins' ? 'coin' : itemPic(k, S.season)}:24"></i>${num(have(k))}</span>`).join('')}</div>` : '') +
      (id === 'shelf' && standsNow().length > 1 ? `<div class="stands${standsNow().length > 3 ? ' many' : ''}">${standsNow().map((s) => `<button data-stand="${s.id}" aria-label="${s.word}" aria-pressed="${s.id === shelfOn}"${Shops.deals?.[s.id] && s.id !== shelfOn ? ' class="dot"' : ''}><i data-i="${s.pic}:26"></i><span>${s.word}</span></button>`).join('')}</div>` : '');
    icons(top);
    const L = top.querySelector('.stands');
    if (L) {
      // If most shelves have fresh stock, a string of red dots conveys very little.
      if (L.querySelectorAll('.dot').length > 2) L.querySelectorAll('.dot').forEach(x => x.classList.remove('dot'));
    }
    m.className = id + (old === null ? ' fresh' : ''); // fresh: opened now, not only drawn again
    m.innerHTML = h;
    icons(m);
    // The chosen stand can change the width of the preview. Centre it after layout.
    if (L) {
      const active = L.querySelector('[aria-pressed=true]');
      if (active) L.scrollLeft = active.offsetLeft - (L.clientWidth - active.offsetWidth) / 2;
    }
    if (id === 'map') {
      const c = $('mapC'),
        r = c.getBoundingClientRect();
      c.width = Math.round(r.width * 2.2);
      c.height = Math.round(r.height * 2.2);
      const viewer = phase === 'open' ? null : mapAt();
      for (const b of m.querySelectorAll('[data-go]')) {
        // names near the edge move in
        const q = b.lastChild.getBoundingClientRect(),
          by = Math.max(0, r.left + 6 - q.left) + Math.min(0, r.right - 6 - q.right);
        if (by) b.lastChild.style.translate = by + 'px 0';
      }
      // Leave space around the visible portraits and quest markers. The
      // larger invisible hit circles do not get to cover a printed name.
      const portraits = [...m.querySelectorAll('[data-face]')].map(f => {
        const q = f.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2,
          a = f.classList.contains('glint') ? 18 : 13;
        return { left: x - a, top: y - a, right: x + a, bottom: y + a };
      });
      const laid = [];
      if (viewer) {
        const [x,y] = onMap(viewer.x, viewer.z), a = r.left + clamp(x*r.width,16,r.width-16), b = r.top + clamp(y*r.height,16,r.height-16);
        laid.push({ left: a-14, top: b-14, right: a+14, bottom: b+14 });
      }
      for (const e of [...m.querySelectorAll('[data-go] > span')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)) {
        const q = e.getBoundingClientRect(),
          x0 = parseFloat(e.style.translate) || 0,
          hits = (set, x, y) => set.some(o => q.left + x < o.right + 3 && q.right + x > o.left - 3 && q.top + y < o.bottom + 2 && q.bottom + y > o.top - 2);
        let dx = 0, dy = 0, score = Infinity;
        for (const x of [0, 12, -12, 24, -24, 36, -36]) {
          if (q.left + x < r.left || q.right + x > r.right) continue;
          for (const y of [0, 8, -8, 16, -16, 24, -24, 32, 40, -32, 48]) {
            if (q.top + y < r.top || q.bottom + y > r.bottom) continue;
            const cost = x*x + y*y + (y < -12 ? 80 : 0) + (hits(portraits,x,y) ? 2600 : 0) + (hits(laid,x,y) ? 10000 : 0);
            if (cost < score) { score = cost; dx = x; dy = y; }
          }
          if (!score) break;
        }
        if (dx || dy) e.style.translate = `${x0 + dx}px ${dy}px`;
        laid.push({ left: q.left + dx, right: q.right + dx, top: q.top + dy, bottom: q.bottom + dy });
      }
      // At a busy stop even a careful tap used to find two faces. Move
      // their painted pictures and their touch centres together by a few pixels.
      const markers = [...m.querySelectorAll('[data-face]')].map(f => [f, f.getBoundingClientRect()]);
      const points = new Map(), centres = [];
      for (const [f, q] of markers) {
        const x = q.left + q.width / 2, y = q.top + q.height / 2;
        const radius = f.classList.contains('glint') ? 17 : 13;
        let at = [x,y], best = Infinity;
        for (let d=0; d<=54 && best>=d*d; d+=6) {
          const n = d ? Math.max(8, d/2) : 1;
          for (let j=0;j<n;j++) {
            const a=x+d*Math.cos(j*TAU/n), b=y+d*Math.sin(j*TAU/n);
            if (a-radius<r.left || a+radius>r.right || b-radius<r.top || b+radius>r.bottom) continue;
            let cost=d*d;
            if (laid.some(o=>a+radius>o.left && a-radius<o.right && b+radius>o.top && b-radius<o.bottom)) cost+=7000;
            for (const [i,k,t] of centres) cost+=Math.max(0,radius+t+1-Math.hypot(a-i,b-k))*550;
            if (cost < best) { best=cost; at=[a,b]; }
          }
        }
        centres.push([...at,radius]);
        const u=(at[0]-r.left)/r.width, v=(at[1]-r.top)/r.height;
        f.style.left = u*100+'%'; f.style.top = v*100+'%';
        points.set(f.dataset.face,[u,v]);
      }
      drawMap(c, S, Town.pals, viewer, points);
    }
    fitPageNotice();
    m.scrollTop = (id === 'shelf' && typeof arg === 'string') || typeof arg === 'object' || (id === 'pals' && REG[arg]) ? 0 : (old ?? 0);
    if (id === 'menu' && arg === 'research') {
      const r = m.querySelector('.study');
      if (r) {
        const area = m.getBoundingClientRect(), bounds = r.getBoundingClientRect();
        if (bounds.top < area.top || bounds.bottom > area.bottom || bounds.top > area.top + 60)
          m.scrollTop += bounds.top - area.top - Math.max(6, Math.min(44, area.height - bounds.height - 6));
      }
    }
    showSought(m);
    if(tried.room&&id==='shelf'){m.scrollTop=0;m.querySelector('.tryRooms [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
    if (id === 'goals' && old === null) goalsReadyAt = performance.now();
    if (id === 'shelf' && (!old || arg) && !m.querySelector('.sought') && (shelfOn === 'tables' || shelfOn === 'stoves')) {
      const price = m.querySelector('[data-up],[data-seat]')?.getBoundingClientRect();
      if (price) m.scrollTop += Math.max(0, price.bottom - m.getBoundingClientRect().bottom + 14);
    }
    if (id === 'map') m.scrollLeft = onMap(S.letter ? postTo()[0] : stirs() ? -6.4 : Gran.at && !gigOn() ? Gran.at[0] : (wanted()[0] || (phase === 'open' ? { x: 0 } : mapAt())).x, 0)[0] * $('mapBox').offsetWidth - m.clientWidth / 2;
  }
  let unveiling;
  function finishRoom(){
    if(!unveiling)return;
    const {b,skip}=unveiling;
    Town.kill(b);skip.remove();$('sheet').style.visibility='';unveiling=null;turned=true;repaint();
  }
  function unveil(home){
    if(!sheetOn||phase==='open'||phase==='decor'||calm||unveiling)return;
    if(home)nestNow();
    const x=home?Nest.OX:Room.OX,z=home?Nest.D-1.3:Room.d-1.3;
    const b=Town.body('burl',x-1.85,z),skip=document.createElement('button');
    b.path=[[x-.52,z]];skip.className='unveil';skip.textContent='Skip';skip.onclick=finishRoom;
    document.body.append(skip);$('sheet').style.visibility='hidden';
    unveiling={home,x,z,b,skip,t:0};Sound.play('build');
  }
  function roomMoment(dt){
    const q=unveiling,{x,z,b}=q;
    q.t+=dt;
    if(q.t>=3.4||!sheetOn)return finishRoom();
    if(!q.hit&&Town.go(b,dt,3.8)){
      q.hit=1;b.ry=.72;gesture(b,'hammer',1);
    }
    if(q.t>.94&&!q.dust){
      q.dust=true;
      for(let i=-8;i<=8;i++)Life.puff('puff',x+i*.32,.35,z-.54,i*.12,.9,0,.39,.82,'#ffe3bb');
      Sound.play('bell');gesture(b,'cheer',1.6);b.ry=0;q.skip.textContent='Back to shop';
    }
    Town.pose(b,T,dt);
  }
  function closeSheet() {
    finishRoom();
    fitClothes(null);
    if (page === 'today' && S.boxes+S.gold) toast('Your parcels are safe. Tap your coins to open them.', 'icon:parcel');
    furnitureDisplay = null;
    const back = page === 'petshop' && petFitting?.back;
    if (page === 'shelf' && Shops.here(Town.you.x)) {
      // Until the player walks away, make the action button an exit.
      // The display itself and its label can still be tapped to reopen.
      leftShelf = { x: Town.you.x, z: Town.you.z };
      near = null;
    }
    petFitting = null;
    clearQuote();
    if (!$('sheet').hidden) Sound.play('close');
    sheetOn = false;
    syncBehind();
    page = swapIn = inspecting = null;
    tryNone();
    $('sheet').hidden = true;
    if (glee) hug();
    if (back && canWalk() && !dest && Pets.all.includes(back) && Math.hypot(Town.you.x-back.x,Town.you.z-back.z) < 2.6) careBar(back);
    nav();
    if (phase === 'morning' && $('card').querySelector('#open')) morningCard(); // only the special: a postcard or the day's numbers stay as they are
  }
  // pull the sheet down to put it away
  {
    let y0 = 0,
      x0 = 0,
      by = null,
      t0 = 0;
    const e = $('sheet'),
      box = () => e.firstChild;
    e.addEventListener('touchstart', (v) => {
      const t = v.touches[0];
      if (by) box().style.transition = box().style.transform = ''; // a second finger in the middle of a pull: the paper goes back
      by = v.touches.length === 1 && box().contains(v.target) && !/input/i.test(v.target.tagName) ? 0 : null;
      y0 = t.clientY;
      x0 = t.clientX;
      t0 = performance.now();
    }, { passive: true });
    e.addEventListener(
      'touchmove',
      (v) => {
        if (by === null) return;
        const dy = v.touches[0].clientY - y0,
          dx = v.touches[0].clientX - x0,
          m = e.querySelector('main');
        if (!by) {
          if (Math.hypot(dx, dy) < 7) return;
          if (dy < Math.abs(dx) || (m.contains(v.target) && m.scrollTop > 0) || !v.cancelable) return void (by = null);
        }
        v.preventDefault();
        by = Math.max(1, dy);
        box().style.transition = 'none';
        box().style.transform = `translateY(${by}px)`;
      },
      { passive: false },
    );
    const drop = (v) => {
      if (!by) return;
      const away = v.type === 'touchend' && by > 110 || (by > 40 && by / (performance.now() - t0) > 0.5);
      by = null;
      box().style.transition = '';
      if (!away) return void (box().style.transform = '');
      Sound.play('tap');
      if (calm) return closeSheet();
      box().style.transform = 'translateY(105%)';
      const was = page;
      sheetOn = false; // the town wakes up while the paper slides off
      e.inert = true;
      syncBehind();
      setTimeout(() => page === was && !sheetOn && closeSheet(), 180);
    };
    e.addEventListener('touchend', drop);
    e.addEventListener('touchcancel', drop);
  }
  function closeAll() {
    closeSheet();
    endTalk();
    card();
    hint();
  }
  $('sheet').oninput = volumeInput;
  let downT = 0; // when the last finger went down
  addEventListener('pointerdown', () => (downT = performance.now()), true);
  $('sheet').onclick = (e) => {
    if (e.detail && (downT < sheetAt || performance.now() - sheetAt < 350)) return; // the tail of the tap that opened it
    // The same finger can land on the backdrop on a second tap. Count
    // from the end of rendering, and leave Close and the rows responsive.
    if (page === 'goals' && e.detail && e.target === $('sheet') && downT - goalsReadyAt < 700) return;
    if (quote && !e.target.closest('#checkCost')) return;
    if (quote && (e.target === quote.box || e.target.closest('[data-back]'))) {
      // A quick second tap on a price can now land on the backdrop.
      if (e.detail && downT - quote.at < 450 && Math.hypot(e.clientX - quote.x, e.clientY - quote.y) < 30) return;
      return clearQuote(true);
    }
    if ((page === 'wear'||fitting) && e.target === $('sheet') && performance.now() < wearIgnore) return;
    // beside the paper: another stand opens, anything else puts the paper away
    const g = e.target === $('sheet') && page === 'shelf' && Shops.at(e.clientX, e.clientY)?.stand;
    if (g && standsNow().includes(g) && g.id !== shelfOn) return toSection(g.id);
    if (e.target === $('sheet') || e.target.closest('.x, [data-shut]')) {
      Sound.play('tap');
      return closeSheet();
    }
    let b = e.target.closest('button');
    if (!quote && page === 'goals' && b?.hasAttribute('data-peek')) {
      const x = UNLOCKS[+b.dataset.peek];
      if (x) return checkCost(b, peekAt(x), e);
    }
    if (!quote && b?.hasAttribute('data-job-help')) {
      const text = $('taskHelp');
      Sound.play('tap');
      text.hidden = !text.hidden;
      b.setAttribute('aria-expanded', !text.hidden);
      if (!text.hidden) {
        const m = $('sheet').querySelector('main'), box = m.getBoundingClientRect();
        const overflow = text.getBoundingClientRect().bottom - box.bottom + 7;
        // Big text zooms the sheet. scrollTop uses unscaled units.
        const room = b.getBoundingClientRect().top - box.top - 8;
        if (overflow > 0 && room > 0) m.scrollTop += Math.min(overflow, room) * m.offsetHeight / box.height;
      }
      return;
    }
    if (b?.hasAttribute('data-show-pip')) {
      const hire = $('sheet').querySelector('[data-hire="pip"]');
      b.closest('details').open = false;
      if (hire) {
        // Centre Pip's card, including the wage and the portrait. If a
        // very short screen cannot fit it, prioritise the actual button.
        const person = hire.closest('.tile'), area = $('sheet').querySelector('main');
        if (person && person.offsetHeight <= area.clientHeight - 8) person.scrollIntoView({ block: 'center', behavior: 'instant' });
        else hire.scrollIntoView({ block: 'end', behavior: 'instant' });
        hire.focus({ preventScroll: true });
      }
      return Sound.play('tap');
    }
    // A picture can open a preview, never spend coins on its own.
    if (!b && !quote && page === 'wear') b = e.target.closest('.tile')?.querySelector('[data-put],[data-off]');
    if (!b && !quote && page === 'shelf') {
      const price = e.target.closest('.tile')?.querySelector('[data-put]');
      if (price && CLO[price.dataset.put] && Shops.here(Town.you.x)) {
        const item = CLO[price.dataset.put];
        fitClothes(fitting === item ? null : item);
        $('sheet').querySelectorAll('.fitting').forEach(el=>el.classList.remove('fitting'));
        if (fitting) price.closest('.tile').classList.add('fitting');
        camera(1);
        return;
      }
    }
    if (!b && !quote) b = e.target.closest('.tile')?.querySelector('[data-up],[data-seat],[data-build]');
    if (!b) return;
    if (quote) {
      if (!b.hasAttribute('data-accept') || (e.detail && (performance.now() - quote.at < 450 || downT < quote.at))) return;
      b = quote.target;
      const current = previewOf(b);
      const valid = b.isConnected && current && JSON.stringify([current, parts(current.cost)]) === quote.key;
      clearQuote();
      if (!valid) return;
    } else if ((b.dataset.train || b.dataset.up || b.dataset.seat || b.dataset.build) && !b.classList.contains('no')) {
      if (e.detail && performance.now() - paidAt < 600) return;
      const info = previewOf(b);
      if (info) return checkCost(b, info, e);
    }
    if (e.detail && b.parentNode.id === 'mapBox' && !b.dataset.water) {
      // the places on the map lie over each other: the name under the finger counts, or else the nearest picture
      const far = (q) => {
        const r = q.getBoundingClientRect(),
          f = (q.dataset.face !== undefined||q.dataset.landmark||q.dataset.resident) ? Math.hypot((r.left + r.right) / 2 - e.clientX, (r.top + r.bottom) / 2 - e.clientY) : false;
        if (f !== false) return f < 24 ? f - 100 : 1e4 + f; // a visible face before an unlabelled building
        const
          n = q.lastElementChild.getBoundingClientRect(),
          on = e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom;
        return on ? -200 : Math.hypot((r.left + r.right) / 2 - e.clientX, (r.top + r.bottom) / 2 - e.clientY);
      };
      if (!e.target.closest('.big')) b = [...b.parentNode.querySelectorAll('[data-go], [data-face], [data-landmark], [data-resident]')].reduce((p, q) => (far(q) < far(p) ? q : p), b);
    }
    const d = b.dataset;
    if (d.book !== undefined) return readBook();
    let won;
    // what is bought makes room for the next thing on the shelf: the second tap of a quick pair must not buy that too
    if (e.detail && b.querySelector('.cost') && performance.now() - paidAt < 600) return;
    // nor may it take off again what it has just put on
    if (d.put || d.off) {
      if (e.detail && !atOnce && performance.now() - wornAt < 350) return;
      wornAt = performance.now();
    }
    if (d.read) {
      if (Study.done(S.study)) return sheet('menu');
      closeSheet();
      return hitStudy();
    }
    if (d.stand) return toSection(d.stand);
    if ('gather' in d) return Sound.play('tap'), closeSheet(), gatherNearby();
    if ('tend' in d) return Sound.play('tap'), closeSheet(), tend();
    if (d.jump) {
      const m = $('sheet').querySelector('main');
      Sound.play('tap');
      const marker = $('to-' + d.jump);
      if (!marker) return;
      const box = m.getBoundingClientRect(), scale = box.width / m.offsetWidth || 1;
      const top = marker.offsetHeight ? m.scrollTop + (marker.getBoundingClientRect().top - box.top) / scale - 4 : 0;
      return m.scrollTo({ top: Math.max(0, top), behavior: calm ? 'auto' : 'smooth' });
    }
    if (d.see) {
      const [w, id] = d.see.split(':');
      Sound.play('tap');
      S.hints.see = 1;
      if (tried[w] === id && (!tried.room||w==='room')) tried = {}, repaint(); // once more: back into the shop
      else tryOn(w, id);
      return sheet('shelf');
    }
    if (d.seek) seek(d.seek);
    if ('cook' in d) return closeSheet(), $('main').click();
    if (d.shop) return Sound.play('tap'), goShop(d.shop);
    if (d.date !== undefined) {
      const root = b.closest('.cal');
      root.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-pressed', 'true');
      root.querySelector('.dayInfo').innerHTML = almanac(+d.date).note;
      const main = root.closest('main');
      if (main.scrollTop > 0 && innerHeight >= 480) main.scrollTop = 0;
      Sound.play('tap');
      return;
    }
    if (d.page || d.pal) {
      Sound.play('tap');
      return d.pal ? sheet('pals', d.pal) : sheet(d.page, d.page === 'petshop' ? 'all' : undefined);
    }
    if (d.slot) {
      Sound.play('tap');
      wearSlot = d.slot;
      wearTurn = 0;
      return sheet('wear', {});
    }
    if ('decorate' in d) {
      Sound.play('tap');
      return phase === 'decor' ? closeSheet() : decorate(d.decorate === 'cafe' ? false : undefined);
    }
    if (d.story) {
      const go = friendRoute(d.story);
      if (!go) return toast(phase === 'open' ? 'Visit after closing.' : 'Try again when they’re back in town.');
      Sound.play('tap');
      closeSheet();
      return go();
    }
    if (d.face) {
      const q = faces().find((q) => q.id === d.face);
      if (!q) {
        const r = REG[d.face];
        if (r) toast(phase === 'open' ? 'Visit after closing.' : `Look for ${r.name} in town later.`, 'folk:' + r.id, 1);
        return;
      }
      Sound.play('tap');
      closeSheet();
      return meet(q);
    }
    if(d.keepsake && S.gems[d.keepsake]){Sound.play('tap');return sheet('keepsake',d.keepsake)}
    if(d.resident){const r=REG[d.resident];if(r)return toast(r.name+'’s home','folk:'+r.id,1);return}
    if(d.landmark){Sound.play('tap');return sheet('site',d.landmark)}
    if (d.go || d.water) {
      if (phase === 'open' || phase === 'decor') return toast('After closing!', 'icon:cup');
      closeSheet();
      if (d.go === 'home') return doorway(1);
      if (Shops.THEMES[d.go]) return goShop(d.go);
      return Town.travel(STOPS.find((p) => p.id === (d.go || d.water)));
    }
    if (d.putin || d.takeout) {
      const B = S.bank,
        n = +(d.putin || d.takeout),
        most = d.putin ? Math.min(Math.floor(S.coins), pigNow().cap - B.in) : B.in;
      if (n < 1 || n > most) return toast(d.takeout ? 'There isn’t that much in it' : B.in >= pigNow().cap ? 'Your pig is full!' : S.coins < Math.max(1, n) ? 'You haven’t got that much' : 'That won’t fit in your pig', 'icon:pig' + B.pig, 1);
      payIn(); // what grew until now grew from the old sum
      B.in += d.putin ? n : -n;
      S.coins += d.putin ? -n : n;
      if (d.putin) Shops.feed();
      Sound.play(d.putin ? 'coin' : 'buy');
      buzz(14);
      save();
      hud();
      nav();
      return sheet(page);
    }
    if (d.pig) {
      const p = PIGS[+d.pig];
      if (+d.pig !== S.bank.pig + 1 || !open(p) || !pay(p.cost)) return;
      payIn();
      S.bank.pig++;
      Sound.play('buy');
      shopNow('bank');
      sold();
      toast(`Your ${p.name.toLowerCase()}!`, 'icon:pig' + d.pig);
      save();
      hud();
      nav();
      return sheet(page);
    }
    if ('sell' in d) {
      const n = Object.values(S.creel).reduce((a, [, c]) => a + c, 0);
      if (!n) return;
      S.creel = {};
      earn(n);
      sold();
      toast(`Sold! +${num(n)}`, 'icon:coin');
      Sound.play('buy');
      buzz([14, 30, 20]);
      save();
      hud();
      nav();
      return sheet(page);
    }
    // an empty place on the menu: down to what could stand there
    if ('coach' in d) {
      look('easy');
      b.setAttribute('aria-pressed', !!Look.easy);
      b.querySelector('b').textContent = Look.easy ? 'On' : 'Off';
      Sound.play('tap');
      return;
    }
    if ('myRecipes' in d) {
      $('sheet').querySelector('[data-mine]')?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
      return;
    }
    if ('stopSwap' in d) {
      inspecting = swapIn = null;
      return sheet('menu');
    }
    if (d.unserve && !swapIn) {
      inspecting = inspecting === d.unserve ? null : d.unserve;
      Sound.play('tap');
      return sheet('menu');
    }
    if (d.fill !== undefined) {
      Sound.play('tap');
      const m = $('sheet').querySelector('main'),
        choices = [...m.querySelectorAll('[data-serve]')],
        target = choices[0] || m.querySelector('.study') || m.querySelector('.learnList .tile');
      if (!target) {
        if (!DISHES.some(d => !S.dish[d.id])) return toast('All your dishes are on the menu.', 'icon:tray', 1);
        const wait = recipeMorning() - S.total;
        return toast(!recipeQueue().length ? 'More recipes as the cove grows.' :
          wait === 1 ? 'New recipe tomorrow morning.' : `New recipe in ${wait} mornings.`, 'icon:book', 1);
      }
      const t = target.closest('.tile') || target;
      t.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      for (const b of choices) b.closest('.tile').classList.add('pickme');
      if (!choices.length) {
        if (S.study && Study.done(S.study)) clearRecipeNotice();
        else if (!S.study && !m.querySelector('[data-learn]')) toast('You need the right equipment first.', 'icon:book', 1);
        t.classList.add('pickme');
      }
      return;
    }
    if (d.serve || d.unserve || d.removeDish) {
      const M = S.menu,
        at = M.indexOf(d.removeDish || d.unserve);
      if (d.serve ? M.includes(d.serve) || !S.dish[d.serve] : at < 0) return;
      inspecting = null;
      if (d.serve && M.length >= MENU_MAX) {
        swapIn = d.serve; // the menu is full: which one makes room?
        Sound.play('tap');
        sheet(page);
        return $('sheet').querySelector('main').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
      }
      if (d.serve) M.push(d.serve);
      else if (swapIn) M[at] = swapIn;
      else if (M.length < 2) return toast('Keep one dish on!', 'icon:cup');
      else M.splice(at, 1);
      swapIn = null;
      if (!SP[S.special]) S.special = null;
      setBar();
      Sound.play('tink', 3);
      save();
      nav();
      sheet(page);
      if (d.serve || d.unserve) $('sheet').querySelector('main').scrollTop = 0;
      return;
    }
    if (d.hook) {
      S.baitOn = +d.hook;
      Sound.play('tap');
      save();
      return sheet(page);
    }
    if (d.tool) {
      if (!pay(toolStep(d.tool).cost)) return;
      S.tool[d.tool]++;
      xpPart(XP_PART.buy);
      const n = S.tool[d.tool];
      if (d.tool === 'bait') S.baitOn = n;
      if (d.tool === 'rod') repaint();
      toast(d.tool === 'bait' ? `${TOOLS.bait.names[n - 1]}: new friends!` : d.tool === 'rod' ? (n === 1 ? 'Now go fishing!' : 'New fish are biting!') : d.tool === 'tray' ? `Carry ${n} plates!` : `${n} at a time!`, 'icon:t-' + d.tool);
    } else if (d.pet) {
      const p = PETS.find((p) => p.id === d.pet),
        met = S.pets[p.id];
      if (!met) {
        if (!pay(p.cost)) return;
        xpPart(XP_PART.buy);
      }
      S.pets[p.id] = 1;
      if (!met) {
        Shops.adopted(p.id);
        // The first bowls are on the house, even if the others ate earlier.
        const gift = (S.care.welcome ||= {})[p.id] = {day:S.total, food:true, sip:true};
        if (!fedNow()) gift.cover = S.care.full = today01() + .4;
      }
      S.pet = p.id;
      petsNow();
      Pets.greet();
      toast(met ? `${p.name} comes along!` : `${p.name} is yours!`, 'pet:' + p.id);
    } else if (d.build) {
      const p = PROJECTS.find((p) => p.id === d.build),
        n = S.town[p.id] || 0;
      if (n > 2 || !pay(p.stages[n])) return;
      if (page === 'site') page = 'town';
      S.town[p.id] = n + 1;
      if (p.id === 'lamps' && !n) S.lamps = { ...S.lamps, day: S.total, by: [], said: -1 };
      parcelFor('icon:p-' + p.id, `${p.name}: ${n + 1} of 3 built`);
      Sound.play('build');
      xpPart(XP_PART.stage);
      const says = () => toast(n === 2 ? `${p.name}: finished!` : `${p.name}: ${n + 1} of 3`, 'icon:p-' + p.id);
      // go and see it go up, unless guests are waiting
      if (Shops.here(Town.you.x)) (toBuild = { id: p.id, says }), toast(`${p.name}: watch it when you go out!`, 'icon:p-' + p.id), repaint();
      else if (phase === 'open' || !walk) says(), repaint();
      else {
        nav();
        save();
        closeSheet();
        return seeBuilt(p.id, says);
      }
    } else if (d.learn) {
      if (!recipeOffers().some(q => q.id === d.learn) || !hasKit(d.learn) || !pay(D[d.learn].cost)) return;
      S.study = Study.begin(d.learn, S.studied);
      rang = '';
      Sound.play('paper');
      if (phase === 'open' && !readWhy(S.study)) {
        hud(); save(); closeSheet();
        return hitStudy();
      }
      // Show the actual timer, even when the book is below the fold.
      won = 'research';
    } else if (d.help) {
      const k = D[S.study?.id]?.uses;
      if (!k || !(S.bag[k] >= 1) || Study.done(S.study)) return Sound.play('no');
      S.bag[k]--;
      Study.feed(S.study);
      Sound.play('plop');
    } else if (d.lid) {
      if (Study.done(S.study)) return closeSheet(), lidCard();
    } else if (d.up) {
      if(trying()){tryNone();world()}
      const u = UPGRADES.find((u) => u.id === d.up);
      if (!u || S.own[u.id] || (u.kit && (!open(u) || !nextKits().includes(u)))) return;
      const recipe = u.kit && firstRecipe(u);
      if (!pay(u.cost)) return; // the paper stays up for a moment: a second tap must not pay again
      xpPart(XP_PART.buy);
      if (u.out) S.places[tables()] = Room.YARDS.map(([x, z]) => [x, Room.d + z]).find(([x, z]) => !Room.now.T.some((t) => Math.hypot(t.x - x, t.z - z) < 1)); // it goes straight out onto the terrace
      const i = tables();
      S.own[u.id] = 1;
      if (u.kit) (S.usedKits ||= {})[u.id] = false;
      if (recipe) S.kitRecipe = recipe.id;
      if (u.table) {
        save();
        return placeTable(i, () => {
          if (u.id !== 'table2' || !tableMorning() || !canReopen() || !Shops.here(Town.you.x) || Shops.id !== 'work') return;
          if (talkOn || sheetOn || busy() || !$('card').hidden) return;
          // Offer a direct route back to service. Browsing keeps you at the same shelf.
          card(`<div class="top"><i data-i="icon:u-table2:54"></i><div><h2>Second table ready!</h2></div></div>
            <div class="two tableChoice"><button class="side" id="stroll">Keep shopping</button>
            <button class="go" id="open">Open café</button></div>`);
          nav();
          $('card').onclick = (e) => {
            if (e.target.closest('#stroll')) { S.hints.again = 1; stroll(); }
            else if (e.target.closest('#open')) openCafe();
          };
        });
      }
      if (u.kit) {
        save();
        return placeKit(u.id);
      }
      toast(`${u.name}: built!`, 'icon:u-' + u.id);
      repaint();
    } else if (d.another && page === 'shelf' && furnitureDisplay) {
      const next = DECOR.find(x => x.of === d.another && !S.things[x.id]);
      if (!next || !S.things[d.another]) return;
      for (const [, , items] of furnitureDisplay.groups) {
        const i = items.findIndex(x => x.id === d.another);
        if (i >= 0) items[i] = next;
      }
      return sheet(page);
    } else if (d.thing) {
      if(trying()){tryNone();world()}
      const x = Decor.BY[d.thing];
      if (S.things[x.id] || (x.of && !S.things[x.of]) || !pay(x.cost)) return;
      if (!x.copyOf) xpPart(XP_PART.buy / 2);
      S.things[x.id] = 1;
      Decor.restock(S.things);
      S.known['decor:' + x.id] = 2;
      if (HOMEWARE.includes(x)) {
        S.saw.deco = 0;
        if (page !== 'shelf') later(0.5, () => toast('In your box at home', 'decor:' + x.id));
      } else {
        const at = Room.auto(x.id, S.decor.length);
        S.decor = Room.now.decor;
        if (page !== 'shelf') toast(at ? Decor.shopName(x, S.season) + ' is in your café' : 'In your box', 'decor:' + x.id);
      }
      repaint();
    } else if (d.roomy) {
      const i = NESTS.findIndex((x) => x.id === d.roomy);
      if (i !== S.nest.size + 1 || !pay(NESTS[i].cost)) return;
      xpPart(XP_PART.buy);
      S.nest.put = Nest.grow(S.nest.size, i, S.nest.put);
      S.nest.size = i;
      toast(NESTS[i].name+' is ready. Visit Home on the map.', 'icon:u-room2',1);
      repaint();
    } else if (d.set) {
      const [w, id] = d.set.split(':'),
        c = (w === 'tset' ? TABLES : CHAIRS).find((c) => c.id === id);
      if (!S[w + 's'][id]) {
        if (!pay(c.cost)) return;
        xpPart(XP_PART.buy / 2);
        toast(`${c.name}!`, `${w}:${id}`);
      }
      S[w + 's'][id] = 1;
      S[w] = id;
      repaint();
    } else if (d.seat) {
      const x = SEATS.find((x) => x.n === +d.seat),
        m = biggerNow(x);
      if (!m || m.i !== +d.nth || !pay(m.cost)) return; // a second tap on the same card must not buy another
      xpPart(XP_PART.buy);
      S.extra++;
      S.seats[m.i] = x.n;
      S.places = { ...m.places }; // it finds a place of its own, or all of them are set out afresh
      save();
      return placeTable(m.i);
    } else if (d.lay) {
      const c = CLOTHS.find((c) => c.id === d.lay);
      if (!S.cloths[c.id]) {
        if (!pay(c.cost)) return;
        xpPart(XP_PART.buy / 2);
      }
      S.cloths[c.id] = 1;
      S.cloth = c.id;
      if (page === 'shelf') tried.cloth=c.id;
      repaint();
    } else if (d.present) {
      const g = PRESENT[d.present];
      if (S.arms.length >= ARMS) return Sound.play('no'), toast('Your arms are full!', 'gift:' + S.arms[0], 1);
      if (!pay(g.cost)) return;
      S.arms.push(g.id);
      toast(`${g.name}: wrapped!`, 'gift:' + g.id);
    } else if (d.care) {
      const c = S.care, id = dressingPet(),
        x = Care.BY[d.care],
        k = PET_FOOD.includes(x) ? 'food' : PET_TOYS.includes(x) ? 'toys' : PET_BEDS.includes(x) ? 'beds' : 'wear';
      if (k === 'food' || !c[k][x.id]) {
        if (!pay(x.cost)) return;
        if (k === 'food') {
          c.food[x.id] = (c.food[x.id] || 0) + 5;
          if (page !== 'shelf') toast('Five more meals', 'care:' + x.id);
        } else {
          c[k][x.id] = 1;
          xpPart(XP_PART.buy / 2);
          if (k !== 'beds' && k !== 'toys' && !id) toast(`${x.name}!`, 'care:' + x.id);
        }
        if (k === 'wear' && id) (c.on[id] ||= {})[x.on] = x.id;
      } else if (k === 'wear' && id) {
        const w = (c.on[id] ||= {});
        w[x.on] = w[x.on] === x.id ? null : x.id;
      }
      if (k === 'toys') c.toy = x.id;
      if (k === 'beds') c.bed = x.id;
      const dressed = k === 'wear' && Pets.all.find(o => o.id === id);
      if (dressed) Care.dress(dressed,c.on[id]);
      if (Nest.group) nestNow();
    } else if (d.nest) {
      const [w, id] = d.nest.split(':');
      S.nest[w] = id;
      if (Nest.group) nestNow();
      Decorate.fresh();
    } else if (d.paper || d.boards || d.bench) {
      const w = d.paper ? 'wall' : d.boards ? 'floor' : 'bench',
        c = (d.paper ? WALLS : d.boards ? FLOORS : COUNTERS).find((c) => c.id === (d.paper || d.boards || d.bench)),
        mine = S[w + 's'];
      if (!mine[c.id]) {
        if (!pay(c.cost)) return;
        xpPart(XP_PART.buy / 2);
        mine[c.id] = 1;
      }
      S[w] = c.id;
      if (page === 'shelf') tried[w] = c.id; // there it hangs
      repaint();
    } else if (d.put) {
      const c = CLO[d.put];
      if (!S.clothes[c.id]) {
        if (!pay(c.cost)) return;
        xpPart(XP_PART.buy / 2);
      }
      fitting = null;
      S.clothes[c.id] = 1;
      S[c.slot] = c.id;
      wearNow(S);
      Town.dress();
    } else if (d.off) {
      S[d.off] = null;
      wearNow(S);
      Town.dress();
    } else if (d.hire) {
      const s = STF[d.hire];
      if (S.staff[s.id] || !pay(s.cost)) return;
      xpPart(XP_PART.buy);
      if (!STAFF.some(x => x.role === s.role && S.staff[x.id])) won = { role: s.role };
      S.staff[s.id] = s.skill;
      comeToWork(s.id);
      if (!won) toast(`${s.name} joined! ${exact(wageOf(s))} coins a day.`, 'staff:' + s.id);
      staffIn();
    } else if (d.shift) {
      comeToWork(d.shift);
      staffIn();
    } else if (d.rest) {
      goHome(d.rest);
      staffIn();
    } else if (d.train) {
      const id = d.train;
      if (!S.staff[id] || S.staff[id] >= 5 || !working(id) || !pay(trainCost(STF[id]))) return;
      xpPart(XP_PART.buy / 2);
      const time = S.dawn.crew[id];
      if (time > 0 && STF[id].role !== 'keep') {
        const amount = earnedPay(id, time);
        (S.dawn.payPrior ||= {})[id] = { time, amount };
      }
      S.staff[id]++;
      toast(`${STF[id].name}: ${S.staff[id]} stars`, 'staff:' + id);
    } else if ('box' in d) won = parcel();
    else if ('far' in d) {
      const x = farNow[d.far];
      if (!x || S.next.order || !pay(x.cost)) return;
      S.next.order = { ...x, day: today() };
      Sound.play('buy');
      toast('Your order arrives on the next real day.', x.pic);
    } else if ('gift' in d) {
      if (!giftDue()) return;
      const g = GIFTS[S.gift.n % 7];
      S.gift.n++;
      S.gift.last = today();
      Sound.play('bell');
      if (g.k === 'coins') {
        const n = Math.round(avg() * 8 * g.n);
        earn(n, true);
        won = { i: 'icon:coin:56', t: g.t, s: num(n) + ' coins in your purse' };
      } else if (g.k === 'box') {
        parcelFor('icon:parcel', 'The tide brought it', g.n);
        won = { i: 'icon:parcel:56', t: g.t, s: 'Ready to open' };
      } else if (g.k === 'gold') {
        parcelFor('icon:parcel', 'Seven days of tide gifts', 1, 1);
        won = { i: 'icon:parcel:56', t: g.t, s: 'Treasure for certain' };
      } else {
        won = giveFind();
        if (!won) {
          parcelFor('icon:parcel', 'The tide brought it', 2);
          won = { i: 'icon:parcel:56', t: 'Two parcels', s: 'This season’s keepsakes: all yours' };
        }
      }
      if (won) won.from = sender();
    } else if ('name' in d) {
      editName($('nm'));
    } else if ('opt' in d) {
      changePref(d.opt);
      if (d.opt === 'full') return;
      if (Object.hasOwn(typeSizes, d.opt)) {
        sheet(page);
        const choice = $('sheet').querySelector('[data-opt="' + d.opt + '"]');
        choice?.focus({ preventScroll: true });
        choice?.closest('.typeSize').scrollIntoView({ block: 'nearest', behavior: 'instant' });
        return;
      }
    } else if ('copy' in d) {
      return copyCode();
    } else if ('paste' in d) {
      return pasteCode();
    } else if ('keep' in d) {
      toast(Copies.put(1) ? 'A copy is kept!' : 'There’s no space for another saved copy.', 'icon:star', 1);
    } else if ('back' in d) {
      const c = Copies.list()[d.back];
      if (!c) return;
      return ask('Go back?', `${c.name}, day ${c.day}. ${copyLabel(c)}. We’ll keep a copy of your current café.`, 'Go back', () => {
        const x = readSave(c.save);
        if (!x) return toast('Couldn’t open that saved copy.');
        Copies.before();
        S = x;
        S.last = Date.now();
        asSaved();
        gemQ.length = news.length = 0; // cards for what this copy may not have
        closeAll();
        clearFolk();
        morning();
        save(true);
        toast('Here you are again!', 'icon:star', 1);
      }, 'Stay here');
    } else if ('reset' in d) {
      return ask(
        'Start over?',
        S.total > 0 ? 'This replaces your current café. Check Settings for saved copies.' : 'This replaces your current café. Older saved copies will stay in Settings.',
        'Start over',
        () => {
          const n = S.name;
          Copies.before();
          S = fresh();
          S.name = n;
          S.started = true;
          asSaved();
          owed = gemQ.length = news.length = 0; // what still waited to be handed over belonged to the old cafe
          waits = false;
          closeAll();
          morning();
          run = null; // or the first day would go on where the old one was
          mirror(() => ashore());
          save(true); // the copy in the cloud starts over too
        },
        'Keep my café',
      );
    } else return;
    hud();
    save();
    sheet(page, won);
    if(d.roomy||d.up&&UPGRADES.some(u=>u.id===d.up&&u.room))unveil(!!d.roomy);
    if (page === 'shelf' && d.thing) {
      const m = $('sheet').querySelector('main'), placed = m.querySelector(`[data-owned="${d.thing}"]`);
      if (placed) {
        placed.classList.add('delivered');
        placed.setAttribute('role', 'status');
        const rect = placed.getBoundingClientRect(), area = m.getBoundingClientRect();
        if (rect.bottom > area.bottom - 8) m.scrollTop += rect.bottom - area.bottom + 8;
        else if (rect.top < area.top + 8) m.scrollTop -= area.top + 8 - rect.top;
      }
    }
    // Show the new count where the player tapped, leaving the shelf tabs clear.
    if (page === 'shelf' && d.care && PET_FOOD.some(f => f.id === d.care)) {
      $('sheet').querySelector(`[data-care="${d.care}"]`)?.closest('.tile')?.classList.add('refilled');
    }
  };
  const staffIn = () => {
    if (phase !== 'open') return;
    // only who is off now goes, and what they carried waits on the slate; all the others just work on
    const on = ['run', 'clean', 'cook'].flatMap(onShift);
    for (const b of Town.crew.filter((b) => !on.includes(b.id))) {
      const L = [...b.duty.L, ...(b.plate ? [b.plate] : [])];
      while (!run.shut && L.length && ready.length < 4) ready.push(L.shift());
      if (bagBy === b) bagBy = null;
      Town.crew.splice(Town.crew.indexOf(b), 1);
      Town.kill(b);
    }
    for (const p of pans) if (p?.chef && !on.includes(p.chef)) p.chef = onShift('cook')[0]; // a cook sent home leaves the pans to whoever is there now, or to you
    for (const id of on) Town.staff(id);
  };
  // the code goes to the clipboard; where that is not allowed it stands there to be copied by hand
  function offerCode() {
    if (S.hints.code || !S.total || !Code.forgets()) return;
    if (!canWalk() || !$('catch').hidden || phase !== 'morning') return void later(2, offerCode);
    S.hints.code = 1;
    copyCode(1);
  }
  function copyCode(first) {
    const box = (did) => {
      talk(
        `<p>${did ? 'Save code copied. Paste it in Notes or send it to yourself.' : first ? 'This browser might lose your café when it closes. Keep a save code so you can bring it back.' : 'Tap the code to select it all, then choose Copy.'}</p>
        ${did || first ? '' : `<textarea id="code" readonly rows="4" aria-label="Your save code">${esc(Code.now)}</textarea>`}
        <button class="go" data-y>${first && !did ? 'Copy my save code' : 'Done'}</button>${first && !did ? '<button class="go buy alt" data-n>Later</button>' : ''}`,
        'you',
        did ? 'Copied!' : first ? 'Keep your café' : 'Your save code',
      );
      if (!did && !first) $('code').onclick = e => e.currentTarget.select();
      $('talk').onclick = (e) => {
        if (e.target.id === 'code') return e.target.select();
        if (e.target.closest('[data-n]')) return endTalk();
        if (!e.target.closest('[data-y]')) return;
        if (first && !did) (first = 0), put();
        else endTalk();
      };
    };
    const put = () => {
      try {
        navigator.clipboard.writeText(Code.now).then(() => box(1), () => box(0));
      } catch {
        box(0);
      }
    };
    first ? Code.make().then(() => box(0)) : put();
  }
  function pasteCode() {
    const look = (bad) => {
      talk(`<p>${bad ? 'That code didn’t work. Copy all of it and try again.' : 'Paste the code you copied earlier.'}</p><input id="code" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Save code"><button class="go" data-y>Bring it back</button><button class="go buy alt" data-n>Cancel</button>`, 'you', 'Your save code');
      $('talk').onclick = async (e) => {
        if (e.target.closest('[data-n]')) return endTalk();
        if (!e.target.closest('[data-y]')) return;
        const x = await Code.read($('code').value);
        if (!x) return look(1);
        const use = () => {
          Copies.before();
          S = x;
          delete S.paintSeason;
          S.last = Date.now();
          asSaved();
          endTalk();
          if (phase === 'title') {
            lastSeen = S.last;
            titleText();
            repaint();
          } else {
            closeAll();
            clearFolk();
            morning();
          }
          save(true);
          if (phase !== 'title') toast('Here you are again!', 'icon:star', 1);
        };
        if (phase === 'title' && !S.started) return use();
        ask('Use this one?', `${x.name}, day ${x.total + 1}. We’ll keep a copy of your current café.`, 'Use it', use, 'Stay here');
      };
    };
    look();
  }
  $('hasCode').onclick = () => (Sound.play('tap'), pasteCode());
  function ask(t, p, yes, fn, no, fn2) {
    talk(
      `<p>${esc(p)}</p><button class="go" data-y>${esc(yes)}</button><button class="go buy alt" data-n>${esc(no)}</button>`,
      'you',
      t,
    );
    const asked = performance.now();
    $('talk').onclick = (e) => {
      if (e.detail && !atOnce && (performance.now() - asked < 900 || pressed.gap < 600)) return; // the button that asked may have been right here: never yes by tapping on and on
      if (e.target.closest('[data-y]')) {
        endTalk();
        fn();
      } else if (e.target.closest('[data-n]')) {
        endTalk();
        fn2?.();
      }
    };
  }
  setInterval(() => {
    if (phase !== 'title' && !document.hidden && !sheetOn) nav();
  }, 5000);

  /* ---------- walking about town ---------- */
  const GAME = {
    get S() {
      return S;
    },
  };
  let painted = '',
    sky = 0, // what falls on people outside: 1 rain, 2 snow
    roomIs = '', // what the cafe's room and its house were built from
    houseIs = '',
    dirty = true,
    joy = null,
    dest = null,
    onArrive = null,
    near = null,
    T = 0;
  const repaint = () => {
    dirty = true;
  };
  const Town = {
    you: null,
    crew: [],
    pals: [],
    extras: [],
    loot: Gather.items, // the ones with `on` are there now
    body(look, x, z, ry = 0) {
      const R = person3(look);
      World.scene.add(R.g);
      const b = { R, x, z, y: World.y(x, z), ry, path: [], look };
      R.g.position.set(x, b.y, z);
      if (look === LUCKY) b.gold = 1;
      return b;
    },
    kill(b) {
      Bubbles.drop(b);
      World.scene.remove(b.R.g);
      // the shape itself is kept: models.js hands the same one out again, and a shape thrown away in the same moment
      // came back invisible
      b.R.g.traverse((o) => o.isMesh && (o !== b.R.mesh && o.geometry.dispose(), o.skeleton?.dispose()));
    },
    drop(c) {
      this.unplate(c);
      this.kill(c.b);
    },
    go(b, dt, sp) {
      if (!b.path.length) {
        b.mv = 0;
        return true;
      }
      const [tx, tz] = b.path[0],
        dx = tx - b.x,
        dz = tz - b.z,
        L = Math.hypot(dx, dz),
        m = sp * dt;
      b.mv = 1;
      if (L > 0.02) b.ry = Math.atan2(dx, dz);
      if (L <= m) {
        b.x = tx;
        b.z = tz;
        b.path.shift();
        if (!b.path.length) {
          b.mv = 0;
          return true;
        }
      } else {
        b.x += (dx / L) * m;
        b.z += (dz / L) * m;
      }
      return false;
    },
    route(b, x, z) {
      b.path = Room.path(b.x, b.z, x, z); // round the tables
    },
    pose(b, t, dt, o = {}) {
      // the ground under somebody who stands still is looked up only now and then
      if (b.gx !== b.x || b.gz !== b.z || !((b.gn = (b.gn || 0) - 1) > 0)) (b.gx = b.x), (b.gz = b.z), (b.gn = 20), (b.gy = World.y(b.x, b.z));
      const y = b.gy;
      if (dt > 0) {
        // how far the feet have to reach (gaits.js)
        const m = b.wasX === undefined ? 0 : Math.min(Math.hypot(b.x - b.wasX, b.z - b.wasZ), 10 * dt),
          R = b.R;
        b.wasX = b.x;
        b.wasZ = b.z;
        R.gone = (R.gone || 0) + m;
        R.pace = R.pace ? R.pace + (m / dt - R.pace) * Math.min(1, dt * 14) : m / dt;
        R.sky = (Room.here(b.x) ? !Room.outside(b.z) : Shops.here(b.x) || Nest.here(b.x)) ? 0 : sky; // 1 rain, 2 snow
      }
      if (!b.hop && b.mv && Math.abs(y - b.y) > 0.42) b.hop = 0.001; // up or down a wall in one jump
      if (b.hop && (b.hop += dt) > 0.36) b.hop = 0;
      b.y = near1(b.y, y, Math.min(1, dt * 12));
      b.R.g.position.set(b.x + (b.sx || 0), b.y + (b.lift || 0) + (b.hop ? Math.sin((b.hop / 0.36) * Math.PI) * 0.55 : 0), b.z + (b.sz || 0));
      if (!b.abed && !(b === Town.you && (Gran.on || Tides.on))) World.foot(b.x + (b.sx || 0), b.y, b.z + (b.sz || 0), b === Town.you && !b.R.g.visible ? 0 : undefined); // no spot under somebody who is not in the picture
      let d = b.ry - b.R.g.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      b.R.g.rotation.y += d * Math.min(1, dt * 11);
      b.wk = (b.wk || 0) + ((b.mv ? 1 : 0) - (b.wk || 0)) * Math.min(1, dt * 12);
      if (b.act && ((b.actT += dt) > b.actLen || (b.mv && (Joys.is(b.act) || Moods.is(b.act))))) b.act = null; // off you go: a small joy never holds you up
      if (b.look === 'nim') Drips.under(b);
      if (o.away) return; // outside the picture: no need to move arms and legs
      const u = this.you; // people nearby turn to look at you, or at your camera
      if (b.R.thank) b.R.lookAt = 0;
      else if (u && b !== u && !calm) b.R.lookAt = Math.hypot(u.x - b.x, u.z - b.z) < 4 && !b.mv ? Math.atan2(u.x - b.x, u.z - b.z) : null;
      if (Photo.on && !b.mv && Math.hypot(u.x - b.x, u.z - b.z) < 7) b.R.lookAt = Math.atan2(Photo.eye[0] - b.x, Photo.eye[2] - b.z);
      if (b.sit && b.gaze !== undefined && !calm) b.R.lookAt = b.gaze === null ? null : b.R.g.rotation.y + b.gaze;
      if(b!==u&&b.sit&&recitalSeat?.parent&&!calm)b.R.lookAt=Math.atan2(u.x-b.x,u.z-b.z);
      animate(b.R, calm && !b.mv ? 1 : t, { walk: b.wk, run: b.run || 0, sit: b.sit, act: b.act, actT: b.actT, ...o });
    },
    plate(c, staff) {
      this.unplate(c);
      const y = this.you;
      c.quick = staff ? 0.2 : 0;
      Service.plate(c, staff ? null : [y.x, y.y + 1.1, y.z + 0.2]);
      if (staff) return;
      c.b.gaze = null;
      y.ry = Math.atan2(c.b.x - y.x, c.b.z - y.z);
      y.turn = T + 0.45;
      gesture(y, 'cheer', 0.42);
    },
    unplate(c) {
      if (c.plate) {
        World.scene.remove(c.plate);
        c.plate = null;
      }
    },
    toCounter() {
      const y = this.you;
      hands(y, []);
      [y.x, y.z] = Room.HOME.you;
      y.y = World.y(y.x, y.z);
      y.ry = 0;
      y.path = [];
      y.sit = 0;
      dest = null;
      this.showPals(false);
      this.clearLoot();
    },
    has: (role) => Town.crew.some((b) => b.duty.role === role),
    staff(id) {
      const o = this.crew.find((c) => c.id === id);
      if (o) return o;
      const role = STF[id].role,
        n = this.crew.filter((b) => b.duty.role === role).length,
        [x, z] = Room.HOME[role],
        b = this.body(STF[id].look, ...(n ? Room.collide(x + (BESIDE[n] || 0), z) : [x, z]));
      b.id = id;
      // L: plates in their hands; what they are on the way to: p a plate, c a guest, k a place on the bench, d some dirt
      b.duty = { role, L: [], p: null, c: null, k: -1, d: null };
      this.crew.push(b);
      return b;
    },
    dropStaff() {
      this.crew.forEach((b) => this.kill(b));
      if (this.crew.includes(bagBy)) bagBy = null; // the bag goes with whoever carried it
      this.crew = [];
    },
    dress() {
      const o = this.you,
        b = this.body('you', o?.x ?? 1.6, o?.z ?? 2.6, o?.ry ?? Math.PI);
      if (o) {
        b.R.g.rotation.y = o.R.g.rotation.y;
        this.kill(o);
      }
      this.you = b;
    },
    // the shop owners, behind their counters until the evening
    owners() {
      if (!atWork())
        for (const k of KEEPERS) {
          if (!S.here[k.id] || this.pals.some((b) => b.k === k)) continue;
          const b = this.body(k.look, ...k.at);
          b.k = k;
          b.r = REG[k.id];
          this.pals.push(b);
        }
    },
    showPals(on) {
      this.pals.forEach((b) => this.kill(b));
      this.pals = [];
      if (!on) return;
      this.owners();
      for (const r of REGULARS)
        if (S.here[r.id] && !contestOn()?.R.slice(0,2).some(([id])=>id===r.id) && !(r.id === 'finlo' && S.finlo > 2 && atWork())) {
          const [x, z, ry] = HOMES[r.id],
            b = this.body(r.id, x, z, ry);
          b.r = r;
          this.pals.push(b);
        }
      const q = rng(S.total * 13 + 5),
        W = [
          [-6.4, 4.8],
          [7, 5.2],
          [0, 12.4],
          [22.8, 0.6],
          [-3.4, 9.6],
          [15.4, -18.4],
        ];
      for (let i = 0; i < 3; i++) {
        const p = W[(q() * 6) | 0],
          v = (S.total * 3 + i) % VISITORS.length, // three new faces a day
          b = this.body(LOOKS[(v * 29 + 7) % LOOKS.length], p[0] + i, p[1]);
        b.v = VISITORS[v];
        this.pals.push(b);
      }
      Life.arrive(this.pals, phase === 'evening', S);
    },
    // the town's own life: life.js decides, this tells it what is going on and does what it asks
    live(t, dt) {
      const e = (this.news ||= {
        S,
        // you were kind to somebody
        kind: (b) => {
          if (S.kindDay === S.total) return;
          S.kindDay = S.total;
          S.pts[b.r.id] = (S.pts[b.r.id] || 0) + 1;
          S.hearts++;
          addXp(XP.heart);
          save();
        },
        present: (who, kind, n) => {
          S.giftDay = S.total;
          gain(kind, n);
          const y = this.you,
            [px, py] = World.project(y.x, y.y + 1.6, y.z);
          const from = this.pals.find((b) => b.r?.id === who);
          if (from) handOver(from, y, 'box-thanks', null, 1.8);
          toast(`A present from ${REG[who]?.name || KEEPERS.find((k) => k.id === who)?.name}!`, 'folk:' + who);
          float(px, py, `+${n} ${ITEMS[kind]?.names[S.season] || kind}`, '#fff', 20);
          emote(y, 'icon:' + itemPic(kind, S.season), 2.2);
          Sound.play('buy');
          save();
        },
      });
      const w = weather();
      e.t = t;
      e.dt = dt;
      e.S = S;
      e.you = this.you;
      e.pals = this.pals;
      e.night = World.night || 0;
      e.season = S.paintSeason ?? S.season;
      e.rain = w === 'rain';
      e.wind = w === 'wind';
      e.snow = e.season === 1;
      e.eve = phase === 'evening';
      e.free = canWalk() && !bench;
      e.still = talkOn;
      e.show = phase !== 'fest';
      e.portrait = phase === 'me';
      e.town = phase !== 'title';
      Sound.scene(e, phase);
      if (!sheetOn && !talkOn) Care.tick(dt); // the throw waits while you read
      if (bench) Rest.tick(dt);
      if (!calm) Homeways.tick(dt, this.you, e.free && !sheetOn && !talkOn && !busy() && !held.length, (S.hat || '') + S.top + S.feet + S.back + S.face);
      if (Wish.busy) Wish.tick(dt, S);
      if (Bond.on && !talkOn && !sheetOn && $('card').hidden) Bond.tick(dt); // a race waits while you read
      Pets.tick({ portrait: Photo.company, perform: Curtain.on ? Curtain.pets : Night.on ? Night.pets : null, bed: Nest.here(this.you.x) && (S.care.bed || Nest.bunks) && (phase === 'evening' || phase === 'night' || (Pets.mate?.rest || 0) > 14) && !cared ? Nest.bunks?.[0] || Nest.PET : null, loft: (phase === 'evening' || phase === 'night') && !cared && Nest.here(this.you.x) ? Nest.bunks?.[1] : null, you: this.you, show: e.show && e.town && phase !== 'arrive' && phase !== 'decor' && !Gran.on && !Sights.on && !(sheetOn && (page === 'wear' || fitting)), still: phase === 'open', night: e.night, pals: this.pals, folk, hungry: !!S.pet && !(fedNow() && sipNow()), quiet: talkOn || sheetOn || Nest.here(this.you.x) || !!Care.game.on || !!Bond.on || !!Fish.on || Stars.on || !!(cared && !cared.r) }, t, dt);
      if (this.host && !Shops.here(this.you.x)) this.host = void this.kill(this.host);
      this.whole(dt);
      if (!this.host && Shops.here(this.you.x) && !$('veil').classList.contains('on')) shopNow(Shops.id); // back from the mirror
      if (this.host) {
        const b = this.host;
        b.wait = Math.max(0, (b.wait || 0) - dt);
        if (!b.wait) b.ry = 0;
        this.pose(b, t, dt);
      }
      seasonalScene(dt);
      Snow.tick(this.you, e.snow, !!S.here.hush, dt);
      Life.scoped = !!S.here.olive;
      this.lampchat(dt);
      Greet.tick(dt);
      Life.tick(e, (this.poser ||= (b, o) => this.pose(b, T, e.dt, o)));
    },
    // you can never be lost: a broken place or a broken pose puts you back where you last stood, freshly dressed
    whole(dt) {
      const y = this.you;
      if ((this.look = (this.look || 0) - dt) > 0) return;
      this.look = 0.5;
      if (unseen()) return; // hidden on purpose
      const g = y.R.g,
        fine = Number.isFinite(y.x + y.y + y.z + y.ry) && y.R.mesh.skeleton.bones.every((b) => Number.isFinite(b.matrixWorld.elements[0] + b.matrixWorld.elements[13] + b.matrixWorld.elements[14]));
      if (fine && g.parent === World.scene && g.visible) return void (this.last = [y.x, y.z, y.ry]);
      const [x, z, ry] = this.last || [1.6, 2.6, 0];
      Object.assign(y, { x, z, ry, y: World.y(x, z), path: [], vx: 0, vz: 0, hop: 0, lift: 0 });
      g.rotation.y = ry;
      this.dress();
    },
    newDay() {
      this.showPals(true);
      const y = this.you;
      y.x = -2.3;
      y.z = 3.4;
      y.ry = Math.PI * 0.85;
      y.path = [];
      y.sit = 0;
      dest = null;
      // nobody stands between the camera and you in the first picture of the day; they stroll in from the side
      for (const b of this.pals)
        if (b.z > y.z + 1.5 && b.z < y.z + 11 && Math.abs(b.x - y.x) < 3.6) [b.x, b.z] = World.collide(y.x + (b.x < y.x ? -5.5 : 6.5), b.z);
      this.spawnLoot();
      const m = REGULARS.filter((r) => S.met[r.id] && S.here[r.id] && S.total > 0);
      S.errand = m.length
        ? { who: rnd(m).id, item: rnd(Object.keys(ITEMS).filter((k) => k !== 'fish' || S.tool.rod)), n: 1, done: 0 }
        : null;
    },
    evening() {
      this.showPals(true);
      this.spawnLoot();
      const y = this.you;
      if (inside(y.x)) return;
      y.x = 1.6;
      y.z = 1.8;
      y.path = [];
      y.ry = Math.PI * 0.1;
    },
    toBeach() {
      this.showPals(false);
      const y = this.you;
      y.x = -4.6;
      y.z = -14.6;
      y.y = World.y(y.x, y.z);
      y.ry = 3.3;
      y.path = [];
      y.sit = 0;
      y.back = 0;
      REGULARS.filter((r) => S.met[r.id]).forEach((r, i) => {
        const p = [
            [-6.3, -15.1],
            [-3, -14.4],
            [-7.9, -16],
            [-1.5, -14.6],
            [-5, -16.3],
            [0, -13.4],
            [-9.4, -15.8],
            [-3.4, -16],
            [1.4, -14.8],
            [-11, -15.2],
            [-1.6, -16.6],
            [-7, -17.4],
            [2.8, -13.6],
            [-9.2, -17.4],
            [0.6, -16.4],
            [-12.4, -14.4],
          ][i % 16],
          b = this.body(r.id, p[0], p[1], 3.2 + (p[0] + 4) * 0.06);
        b.fest = 1;
        this.pals.push(b);
      });
    },
    clearLoot() {
      Gather.clear();
    },
    spawnLoot() {
      Gather.deal();
    },
    // something reached the player's arms: into the bag, with a note that climbs while the picking goes on
    award(kind, shiny) {
      const had = have(kind),
        { n } = harvest(kind, shiny),
        u = this.you,
        dish = specialsNow().find((d) => d.takes === kind && had < d.n && have(kind) >= d.n);
      if (dish) later(0.8, () => toast(`Enough for ${dish.name.toLowerCase()}!`, 'food:' + dish.id)); // what it is good for, the moment it is
      streak = T - streakT < 7 ? streak + 1 : 1;
      streakT = T;
      const five = streak % 5 === 0;
      if (five && kind !== 'honey') gain(kind, 1);
      Sound.play('pick', streak, five);
      const [x, y] = World.project(u.x, u.y + 1.5, u.z);
      if (shiny) {
        Sound.play('star');
        burst(x, y, '#ffd24d', 26);
        gesture(u, 'cheer', 0.7);
        emote(u, 'icon:parcel');
      }
      buzz(shiny ? [18, 40, 34] : five ? 22 : 10);
      float(x + (streak % 2 ? 22 : -22), y - 6, '+' + (n + (five && kind !== 'honey' ? 1 : 0)), five || shiny ? '#ffe27a' : '#fff', five || shiny ? 28 : 22);
      wings.push({ kind, x, y, t: 0, five, c: (wingPic[kind + S.season] ||= icon('icon', itemPic(kind, S.season), 40)) });
      saveSoon = 1.2;
    },
    // out of the water and over the head: fish.js has done the pose, this is the picture card and the bag
    caught(f, cm, times) {
      if (f.junk) return this.tossed(f);
      if (f.gem) return treasure(f.id);
      const o = (S.fish[f.id] ||= { n: 0, best: 0 }),
        first = !o.n,
        best = cm > o.best,
        u = this.you,
        { n } = harvest('fish', !!f.rare, times),
        [x, y] = World.project(u.x, u.y + 2.6, u.z);
      o.n++;
      o.best = Math.max(o.best, cm);
      const q = (S.creel[f.id] ||= [0, 0]),
        C = contestOn();
      q[0]++;
      q[1] += Math.round((lending() ? 0.5 : 1) * f.pay * lerp(0.7, 1.5, (cm - f.cm[0]) / (f.cm[1] - f.cm[0])));
      if (C && cm > C.mine) {
        const was = ranks(C).findIndex(([w]) => w === 'you');
        C.mine = cm;
        const now = ranks(C).findIndex(([w]) => w === 'you');
        later(1.6, () => toast(now < was || now === 0 ? ['First place!', 'Second place!', 'Third place!'][now] || `${cm} cm!` : `${cm} cm!`, 'icon:fish'));
      }
      if (S.finlo === 2) opened();
      if (first) parcelFor('fish:' + f.id, `Your first ${f.name.toLowerCase()}`);
      if (first || f.rare) Sound.play('star');
      burst(x, y, first || f.rare ? '#ffd24d' : '#bff0f4', first ? 30 : 14);
      buzz(first ? [18, 40, 34] : 18);
      const e = $('catch');
      e.innerHTML = `<i data-i="fish:${f.id}:72"></i><span><b>${f.name}</b><small>${cm} cm${best && !first ? ', best yet!' : first ? '' : `, best ${o.best}`}</small></span>${first ? '<em><i data-i="icon:emo-star:40"></i>New!</em><i data-i="icon:parcel:40"></i>' : ''}`;
      icons(e);
      e.className = first ? 'new' : '';
      e.hidden = !$('card').hidden; // the evening's card may have come while it was still in the air
      later(0.9, () => {
        wings.push({ kind: 'fish', x, y: y + 60, t: 0, five: false, c: (wingPic['fish' + S.season] ||= icon('icon', 'fish', 40)) });
        float(World.w * 0.8, World.h * 0.44, '+' + n, first || f.rare ? '#ffe27a' : '#fff', 28);
      });
      saveSoon = 0.6;
    },
    // somebody else's rubbish: a look, a shrug, and away it goes
    tossed(f, pic = 'fish:') {
      const u = this.you,
        [x, y] = World.project(u.x, u.y + 2.6, u.z),
        e = $('catch');
      S.junk[f.id] = (S.junk[f.id] || 0) + 1;
      Sound.play('thud');
      burst(x, y, '#cfd8d2', 8);
      e.innerHTML = `<i data-i="${pic}${f.id}:72"></i><span><b>${f.name}</b><small>${f.say}</small></span>`;
      icons(e);
      e.className = 'junk';
      e.hidden = false;
      clearTimeout(gemT);
      if (!Fish.on) gemT = setTimeout(() => (e.hidden = true), 5000); // the next cast takes the others away
      later(0.5, () => emote(u, 'question', 1.6));
      saveSoon = 0.6;
    },
    foundKeep() {
      const u = this.you,
        [x, y] = World.project(u.x, u.y + 1.5, u.z),
        w = giveFind();
      Sound.play('find');
      burst(x, y, '#ffd24d', 20);
      buzz([18, 40, 34]);
      if (w) toast(`${w.t}!`, w.i.replace(/:\d+$/, ''));
      else {
        const n = Math.round(avg() * 8);
        earn(n);
        float(x, y, '+' + num(n), '#fff', 20);
      }
      save();
    },
    // A neighbour may mention the dark on a walk you choose. Thanks last four days, once each.
    lampline(b) {
      const id = (b.r || b.k)?.id,
        L = LAMPTALK[id];
      if (!L || S.total < 1) return null;
      if (!S.town.lamps) {
        if (phase !== 'evening' || S.total < 3 || S.lamps.moan >= 0 || !open(PROJECT.lamps)) return null;
        S.lamps.moan = S.total;
        return L.dark;
      }
      if (S.total - S.lamps.day > 4 || S.lamps.by.includes(id)) return null;
      S.lamps.by.push(id);
      S.pts[id] = (S.pts[id] || 0) + 1;
      return L.lit;
    },
    lampchat(dt) {
      if (!S.town.lamps || S.total - S.lamps.day > 4 || S.lamps.said === S.total || (lampT -= dt) > 0) return;
      lampT = 1.5;
      if (!canWalk() || busy() || bench || Fish.on || (phase !== 'evening' && phase !== 'morning')) return;
      const y = this.you,
        b = this.pals.find((b) => (b.r || b.k) && b.L?.st !== 'nap' && Math.hypot(b.x - y.x, b.z - y.z) < 5 && !Bubbles.list.some((q) => q.body === b)),
        line = b && this.lampline(b);
      if (!line) return;
      S.lamps.said = S.total;
      b.wait = 4;
      b.ry = Math.atan2(y.x - b.x, y.z - b.z);
      gesture(b, 'cheer', 1.6);
      emote(b, 'heart', 2);
      readLine(b, line);
    },
    // the first hello of the day, from where you stand
    hello(b) {
      if (Fish.on) {
        if (!Fish.free) return;
        Fish.leave();
      }
      dest = null;
      this.you.path = [];
      hail(b);
      if (!b.r || !this.recordChat(b)) return;
      later(0.5, () => Sound.play('heart'));
      save();
    },
    recordChat(b) {
      const id = b.r.id;
      if (S.chatted.includes(id)) return false;
      S.chatted.push(id);
      Journal.mark(S, id, 'chat');
      S.pts[id] = (S.pts[id] || 0) + 1;
      S.hearts++;
      addXp(XP.heart);
      return true;
    },
    talk(b,story=false) {
      // Their reply stays on screen until the player continues.
      const y = this.you,
        r = b.r;
      if (b.mine && Bond.on?.b === b) return emote(b, 'bang', 0.9); // in the middle of a race: no time to talk
      b.ry = Math.atan2(y.x - b.x, y.z - b.z);
      y.ry = Math.atan2(b.x - y.x, b.z - y.z);
      b.path = [];
      b.wait = 4;
      if (story && r && !b.mine && storyDue(r) && (r.id!=='finlo'||S.finlo>=3)) { this.recordChat(b); b.tale=T+4; return moment(r,b); }
      if ((r || b.k) && delivered(b)) return;
      if (r && Life.give(b)) return gesture(b, 'bow', 1.6), later(1.8, () => around1(b) && canWalk() && !bench && !Fish.on && !Bond.on && Math.hypot(b.x - y.x, b.z - y.z) < 3 && this.talk(b));
      if (!r) {
        gesture(b, rnd(['wave', 'bow', 'look']));
        emote(b, rnd(['note', 'spark', 'star']));
        {
          const L = timely(b.v.slice(1), ...nowIs());
          return readLine(b, L[(b.said = b.said ? 0 : 1) % L.length]);
        }
      }
      if (r.id === 'finlo' && S.finlo < 3) {
        // A conversation about the lesson counts as a hello too.
        const first = this.recordChat(b);
        if (first) save();
        if (S.finlo === 2) return lesson(b);
        gesture(b, 'wave');
        if (!first) return readLine(b, 'After lunch, I’ll teach you to fish. I’ve got two rods.');
        const closed = phase === 'evening' || isNight();
        return readLine(b, closed ? 'Can I come by the café tomorrow? I’ll bring the spare rod.'
          : S.moved === S.total ? 'I packed two rods and no lunch! Is your café open?'
          : 'Lunch at your café? Then I’ll teach you to fish.');
      }
      const E = S.errand;
      // Tapping a story starts with that story. Finish an errand first if
      // the player brought something for this particular friend.
      if (!b.mine && storyDue(r) && !(E && !E.done && E.who === r.id)) {
        this.recordChat(b);
        b.tale = T + 4;
        moment(r, b);
        return;
      }
      const own = TALK[r.id];
      // sooner or later they let slip what they like
      const hint = S.here.truffle && !(spoken[r.id] || []).includes(own.taste) && !Object.values(bondOf(r.id).knows).includes(3) && Math.random() < (bondOf(r.id).heard ? 0.12 : 0.4);
      const now = nowIs();
      const news = (s) => fitsNow(s, ...now) && !(spoken[r.id] || []).includes(s);
      let line = hint ? own.taste : isNight() && Math.random() < 0.5 && news(EVENING[r.id]) ? EVENING[r.id] : Math.random() < 0.25 && news(own.season[S.season]) ? own.season[S.season] : freshOf(r.id, timely(CHAT[r.id], ...now));
      const errandTurn = E && !E.done && E.who === r.id;
      if (errandTurn) {
        if ((S.bag[E.item] || 0) >= E.n) {
          S.bag[E.item] -= E.n;
          E.done = 1;
          S.pts[r.id] = (S.pts[r.id] || 0) + 2;
          S.hearts += 2;
          addXp(2 * XP.heart);
          const [x, yy] = World.project(b.x, b.y + 1.4, b.z);
          thanksFrom(r.id);
          burst(x, yy, '#ffd24d', 14);
          Sound.play('buy');
          gesture(y, 'bow');
          Greet.play(b, 'love', 'cheer', 1.8);
          line = r.id==='pell' && S.letter?.by==='pell' ? 'Just what I needed for my rounds. Thank you!' : THANKS[r.id];
        } else {
          gesture(b, 'look');
          emote(b, 'icon:' + itemPic(E.item, S.season), 2.6);
          line = ASK[r.id];
        }
      } else {
        // hello the first time; asked again within the minute they laugh
        Greet.play(b, T - (b.hailed ?? -99) < 60 ? 'ha' : 'hi');
        b.hailed = T;
      }
      const lamp = !hint && E?.who !== r.id && this.lampline(b);
      if (hint && line === own.taste && !lamp) bondOf(r.id).heard = 1;
      if (!lamp && spoken[r.id]?.at(-1) !== line) (spoken[r.id] ||= []).push(line), spoken[r.id].length > 4 && spoken[r.id].shift();
      if (errandTurn) readLine(b, line, r.name, E.done ? undefined : E);
      else readLine(b, lamp ? lamp : hint ? line : S.you && !S.chatted.includes(r.id) && fitsNow(own.you, ...now) && Math.random() < 0.4 ? own.you.replace('{you}', S.you) : line);
      if (r.id !== 'finlo' || S.finlo > 2) careBar(b);
      if (this.recordChat(b)) {
        if (!Bubbles.list.some(q => q.body === b && q.kind === 'feel')) emote(b, 'heart');
        Sound.play('heart');
      }
      if (!errandTurn) tale(r, b, .48, 9);
      save();
    },
    travel(p) {
      const v = $('veil');
      if (Bond.on) apart();
      Fish.leave();
      v.classList.add('on');
      card();
      setTimeout(() => {
        v.classList.remove('on');
        if (bench) stand(); // and whoever sat beside you gets up too
        const y = this.you;
        y.sit = 0;
        [y.x, y.z] = World.collide(p.at[0], p.at[1]);
        y.y = World.y(y.x, y.z);
        y.ry = p.at[2];
        y.R.g.rotation.y = p.at[2];
        y.path = [];
        dest = null;
        walk = true;
        if (phase === 'evening' && !this.pals.length) this.showPals(true);
        camera(1);
        nav();
        skipBuilt();
        p.then?.();
        if (p.page)
          setTimeout(() => {
            if (!sheetOn && !talkOn) visit(p);
          }, 420);
      }, 260);
    },
    use(l) {
      const y = this.you;
      if (!l.on) return;
      y.ry = Math.atan2(l.x - y.x, l.z - y.z);
      if (l.r > 1) {
        // Plant your feet before the first shake. Coasting after a run
        // otherwise looks like walking away and cancels the harvest.
        dest = onArrive = null;
        halt(y);
        return Gather.work(l);
      }
      Outdoors.pick(y, l.kind);
      Gather.take(l);
    },
    // What the big button offers. With a point p: what a tap on that spot of ground means.
    // see(distance, range, word, action, where it is {x, z}, picture in HANDS, size of the ring)
    nearest() {
      const y = this.you,
        o = y;
      let best = null,
        bd = 1e9;
      const see = (d, r, word, fn, at, pic, ring = 0.7) => {
        if (d > r) return;
        if (near?.at === at) d -= 0.45; // do not flicker between two neighbours
        if (d < bd) {
          bd = d;
          best = { word, fn, at, pic, ring };
        }
      };
      if (Nest.here(o.x)) {
        for (const s of Nest.SPOTS) if (s.on && (s.id !== 'bed' || phase === 'evening' || isNight())) see(Math.hypot(Nest.OX + s.at[0] - o.x, s.at[1] - o.z), 1.1, homely[s.id].word, homely[s.id].fn, (s.spot ||= { x: Nest.OX + s.at[0], z: s.at[1] }), homely[s.id].pic, 0.6);
        return best || { word: 'Go out', fn: goOut, pic: 'door' };
      }
      if (Shops.here(o.x)) {
        if (leftShelf && !sheetOn) {
          if (Math.hypot(o.x - leftShelf.x, o.z - leftShelf.z) < 0.78) return { word: 'Go out', fn: goOut, pic: 'door' };
          leftShelf = null;
        }
        for (const s of standsNow()) see(Math.hypot(Shops.OX + s.at[0] - o.x, s.at[1] - o.z), 1.1, s.word, () => toStand(s.id), (s.spot ||= { x: Shops.OX + s.at[0], z: s.at[1] }), 'pick', 0.6);
        if (this.host) see(Math.hypot(this.host.x - o.x, 2.6 - o.z) + 0.2, 1.2, 'Say hi', () => this.talk(this.host), this.host, 'talk', 0.6);
        see(Math.hypot(Shops.OX - o.x, Shops.D - 0.5 - o.z), 1.0, 'Go out', () => doorway(0, Shops.id), Shops, 'door', 0.6);
        return best || { word: 'Go out', fn: goOut, pic: 'door' };
      }
      if (onCoast() && !Bond.on && !Fish.on && !homing) {
        const {note,pier}=Tides;
        if (Tides.waiting(S)) see(Math.hypot(note.x-o.x,note.z-o.z)-.63,1.03,'Bottle',readBottle,note,'pick',.61);
        if (Tides.known(S)) see(Math.hypot(pier.x-o.x,pier.z-o.z)-.57,1.26,'Sail',setSail,pier,'star',.73);
      }
      if (mayVisit() && !Bond.on && !Fish.on && !homing && onBeach()) see(Math.hypot(shoreStep.x - o.x, shoreStep.z - o.z) - 1.3, .35, 'Visit Oom', visitOom, shoreStep, 'star', .81);
      if (Gran.at) see(Math.hypot(Gran.at[0] - o.x, Gran.at[1] - o.z) - 0.4, 2, 'Look', granTin, (Gran.at.spot ||= { x: Gran.at[0], z: Gran.at[1] }), 'pick', 0.6);
      if (Dig.at) see(Math.hypot(Dig.at[0] - o.x, Dig.at[1] - o.z) - 0.4, 1.8, 'Dig', dig, (Dig.at.spot ||= { x: Dig.at[0], z: Dig.at[1] }), 'pick', 0.8);
      if (Detect.at) see(Math.hypot(Detect.at[0] - o.x, Detect.at[1] - o.z) - 0.8, 2.2, 'Dig', metalDig, (Detect.at.spot ||= { x: Detect.at[0], z: Detect.at[1] }), 'pick', 0.8);
      // far things are passed over first: this runs ten times a second
      const far = (x, z) => Math.abs(x - o.x) > 4.5 || Math.abs(z - o.z) > 4.5;
      for (const b of this.pals)
        if (!far(b.x, b.z)) see(Math.hypot(b.x - o.x, b.z - o.z) - 0.3, 2.3, 'Say hi', () => this.talk(b), b, 'talk', 0.75);
      for (const l of this.loot)
        if (l.on && l.r > 1 && !far(l.x, l.z))
          see(
            Math.hypot(l.x - o.x, l.z - o.z) - (l.r > 1 ? 0.7 : 0.3), // work comes before a bench close by
            l.r + 0.4,
            { tree: 'Shake', log: 'Chop' }[l.what] || 'Pick up',
            () => this.use(l),
            l,
            { tree: 'tree', log: 'axe' }[l.what] || 'pick',
            l.r > 1 ? 1.1 : 0.6,
          );
      for (const s of STOPS)
        if (s.page && stopUp(s)) {
          const q = World.PLACES[s.id];
          if (far(q[0], q[1]) && far(s.at[0], s.at[1])) continue;
          see(
            Math.min(Math.hypot(q[0] - o.x, q[1] - o.z) - 0.6, Math.hypot(s.at[0] - o.x, s.at[1] - o.z) + 0.4),
            s.id === 'board' ? 2.2 : 3.6,
            { work: 'Workshop', tailor: 'Tailor', board: 'Notices', post: 'Post', bait: 'Bait', home: 'Go in' }[s.id] || s.name,
            () => visit(s),
            (s.spot ||= { x: s.at[0], z: s.at[1] }),
            s.id === 'board' ? 'board' : 'door',
            0.9,
          );
        }
      for (const s of canFish() ? Fish.spots : [])
        if ((!s.own || S.own[s.own]) && !far(s.x, s.z)) see(Math.hypot(s.x - o.x, s.z - o.z) - (best?.word === 'Say hi' && Math.hypot(s.x-o.x,s.z-o.z) <= 1.5 ? 2.4 : .2), 2.2, 'Fish', () => goFish(s), s, 'rod', 1);
      for (const p of PROJECTS)
        if ((S.town[p.id] || 0) < 3) {
          const { sign } = Projects.SITES[p.id];
          if (far(sign[0], sign[1]) || !open(p)) continue;
          const [x, z] = sign;
          see(Math.hypot(x - o.x, z - o.z) - 0.4, 1.9, 'Build', () => sheet('site', p.id), (p.spot ||= { x, z }), 'build', 0.75);
        }
      for (const p of scopes()) see(Math.hypot(p.x - o.x, p.z - o.z) - (best?.word==='Say hi' && Math.hypot(p.x-o.x,p.z-o.z)<1.5 ? 2.4 : 0), 2.2, 'Stars', Stargaze, p, 'star', 0.8);
      for (const b of Rest.LIST)
        if (!far(b.mid[0], b.mid[1])) see(Math.hypot(b.mid[0] - o.x, b.mid[1] - o.z), 2.3, 'Sit', () => sitOn(b), (b.spot ||= { x: b.mid[0], z: b.mid[1] }), 'sit', 1);
      if (gigOn()) {
        const [x, z] = Projects.SITES.stage.mid;
        see(Math.hypot(o.x - x, (o.z - z - 1.6) * 0.8) - 2.4, 2.4, 'Listen', gig, Object.assign(GIGAT, { x, z: z + 2.4 }), 'star', 1.2);
      }
      if (!Wish.busy && (S.total || S.coins > 2)) see(Math.hypot(o.x - Wish.AT[0], o.z - Wish.AT[1]) - 1.2, 1.5, 'Wish', wish, WISHAT, 'star', 1);
      return best;
    },
  };

  /* ---------- camera and drawing ---------- */
  const cv = $('scene'),
    fx = $('fx'),
    g = fx.getContext('2d');
  let resized = false,
    turned = false, // the tablet was turned: the camera takes its new place at once
    fxOn = true;
  function size() {
    resized = false;
    const was = World.w;
    World.size(cv.clientWidth || innerWidth || 390, cv.clientHeight || innerHeight || 800); // what is really on screen, whatever the browser bars do
    fx.width = World.w;
    fx.height = World.h;
    Photo.size();
    if (was && Math.abs(World.w - was) > was * 0.15) {
      turned = true;
      joy = null; // the finger that steered has let go
      scrollTo(0, 0);
    }
  }
  // The clock reaches 3 pm at .40, 5 pm at .50 and dusk at NIGHT_AT.
  // Map only the lighting to its own colour keys. At dusk and beyond
  // rejoin the original curve, including the moon and night activities.
  function daylight(part) {
    if (part < 0.24) return lerp(0.13, 0.285, part / 0.24);
    if (part < 0.4) return lerp(0.285, 0.34, (part - 0.24) / 0.16);
    if (part < 0.53) return lerp(0.34, 0.48, (part - 0.4) / 0.13);
    if (part < NIGHT_AT) return lerp(0.48, 0.13 + NIGHT_AT * 0.82, (part - 0.53) / (NIGHT_AT - 0.53));
    return 0.13 + part * 0.82;
  }
  const dayT = () =>
    phase === 'fest' || phase === 'evening' || phase === 'night'
      ? Math.max(0.79, phase === 'fest' ? 0.95 : 0.13 + (clock / DAY_LEN) * 0.82)
      : phase === 'title'
        ? 0.2
        : ['arrive', 'season', 'me'].includes(phase)
          ? 0.13
          : daylight(clamp(clock / DAY_LEN, 0, 1));
  const eye = [0, 0, 0],
    aimAt = [0, 0, 0],
    foc = [0, 0, 0],
    view = { x: 0, y: 0, z: 0, turn: 0, spin: 0, d: 12, e: 0.5, t: 0, close: 0, up: 0.5, clear: 0, vd: 0, ve: 0 }; // t: seconds since the walking camera took over; up: the tilt it goes for; clear: seconds a lower one would do; vd, ve: how fast distance and tilt change
  // While the camera stays within two metres sideways, only trees in this band
  // can enter either sightline. Include the whole orchard, even before it grows.
  const closeTrees = [];
  let treeX = Infinity, treeCount = 0, treeSource;
  function besideCamera(x) {
    const trees = World.trees;
    if (Math.abs(x - treeX) <= 2 && trees === treeSource && trees.length === treeCount) return closeTrees;
    treeX = x;
    treeSource = trees;
    treeCount = trees.length;
    let n = 0;
    for (const t of trees) if (t.full || Math.abs(t.x - x) <= 2.5 + 2 * (t.s || 1)) closeTrees[n++] = t;
    closeTrees.length = n;
    return closeTrees;
  }
  // would the camera sit in a tree, a roof or a hillside here?
  function eyeBlocked(x, y, z) {
    if (y < World.y(x, z) + 1.8) return true;
    for (const t of besideCamera(x)) {
      const s = t.s || 1;
      if (y > t.y + 1 && y < t.y + 5.4 * s + 0.4 && Math.hypot(t.x - x, t.z - z) < 2 * s + 0.5) return true;
    }
    for (const b of World.blocks)
      if (b.length > 3 && b[2] > 1 && b[3] > 0.8 && Math.abs(b[0] - x) < Math.max(b[2], b[3]) + 0.9 && Math.hypot(b[0] - x, b[1] - z) < Math.max(b[2], b[3]) + 0.9 && y < World.y(b[0], b[1]) + 5.6)
        return true;
    return false;
  }
  // does a tree crown stand between the camera and the player?
  function hidden(x, y, z, d, e) {
    const c = Math.cos(e),
      s = Math.sin(e);
    for (const t of besideCamera(x)) {
      const q = t.s || 1,
        dz = t.z - z,
        dy = t.y + 3.3 * q - y;
      if (dz < 0.5 || dz > d || Math.abs(t.x - x) > 1.5 * q) continue;
      if (Math.abs(dy * c - dz * s) < 1.7 * q) return true;
    }
    return false;
  }
  const near1 = (v, to, k) => (Math.abs(to - v) < 1e-5 ? to : v + (to - v) * k); // eases, and does arrive
  // like a soft spring: starts gently, stops gently, never swings past
  function glide(v, key, speed, to, w, dt) {
    const off = v[key] - to,
      j = (v[speed] + w * off) * dt,
      q = Math.exp(-w * dt);
    if (Math.abs(off) < 1e-5 && Math.abs(v[speed]) < 1e-4) return (v[key] = to), (v[speed] = 0);
    v[key] = to + (off + j) * q;
    v[speed] = (v[speed] - w * j) * q;
  }
  // Pick a clear side once when a friend stops with you. A wall beside
  // their face can hide them while the path to the player is completely clear.
  function pairAngle(y, friend, d, tilt) {
    const near = Town.pals.filter(p => p !== friend && p.R.g.visible && Math.hypot(p.x-y.x, p.z-y.z) < 3.6);
    const c = {}, upper = y.y + 1 + d * Math.sin(tilt), radius = d * Math.cos(tilt);
    let best = Infinity, turn = 0;
    for (const angle of [0, .42, -.42, .8, -.8, 1.14, -1.14, 1.48, -1.48, 1.88, -1.88, 2.33, -2.33, Math.PI]) {
      const sin = Math.sin(angle), cos = Math.cos(angle);
      const across = (p, q) => Math.abs((p.x-q.x)*cos - (p.z-q.z)*sin);
      let score = Math.abs(angle) * .42 + 5 * Math.max(0, 1.19 - across(y,friend));
      if (score >= best) continue;
      c.x = y.x + sin*radius; c.z = y.z + cos*radius; c.y = upper;
      if (eyeBlocked(c.x,c.y,c.z)) score += 4;
      for (const person of [y, friend]) {
        for (const dx of [0, -.34, .34]) {
          if (Peek.blocked(person.x+cos*dx, person.y+1.18, person.z-sin*dx, c)) score += dx ? 3 : 9;
        }
        for (const q of near) {
          const forward = (q.x-person.x)*sin + (q.z-person.z)*cos;
          if (forward > 0 && forward < 2.4) score += Math.max(0, 1.05 - across(q,person)) * 5;
        }
      }
      if (score < best) { turn = angle; best = score; }
      if (!best) break;
    }
    return turn;
  }
  function follow(y, a, snap, dt) {
    const v = view,
      still = calm || snap;
    if (snap) v.t = 9;
    // you were put somewhere else: the camera does not run after you
    else if (Math.abs(v.x - y.x) + Math.abs(v.z - y.z) > 9) (v.x = y.x), (v.y = y.y), (v.z = y.z), (v.t = 0);
    v.t += dt;
    // look a little ahead: 1/5.5 s makes up for the easing, the rest is the lead
    const k = still ? 1 : 1 - Math.exp(-5.5 * dt),
      lead = calm ? 0 : 0.32,
      vx = y.vx || 0,
      vz = y.vz || 0;
    v.x = near1(v.x, y.x + vx * lead, k);
    v.y = near1(v.y, y.y, k);
    v.z = near1(v.z, y.z + vz * (vz > 0 ? lead + 0.1 : lead), k);
    let d = clamp(6.1 / (0.933 * a), 10.6, 13.4);
    if (!calm) d *= talkOn || v.close > T ? 0.8 : 1 + 0.1 * (y.run || 0);
    // A clear camera position can still look straight through the bank below it.
    // Sample the rise towards the camera, including the slope immediately behind the feet.
    let e = 0.5;
    if (v.bankX == null || snap || Math.abs(y.x - v.bankX) + Math.abs(y.z - v.bankZ) > 0.18) {
      v.bankX = y.x;
      v.bankZ = y.z;
      let rise = 0;
      for (let dz = 0.45; dz < 10; dz += 0.45)
        rise = Math.max(rise, (World.height(y.x, y.z + dz) - y.y - 0.14) / dz);
      v.bank = Math.min(1.39, Math.atan(rise) + (rise > .65 ? .19 : .09));
    }
    e = Math.max(e, v.bank);
    // Ease up to see the path by the water over the café roof.
    const cafe = World.cafeBlocks?.[0];
    if (cafe && v.z < cafe[1]) {
      const across = smooth(cafe[2]+2, cafe[2]-.4, Math.abs(v.x-cafe[0]));
      const gap = cafe[1]-v.z;
      e = Math.max(e, .5 + .18 * across * smooth(0,2.3,gap) * smooth(11,4,gap));
    }
    // At the back of the square look over the handle. A small rise while
    // approaching the rim avoids opening a hole through the moving water.
    const gap = WISHAT.z - v.z;
    if (gap > .4 && gap < 5 && Math.abs(v.x - WISHAT.x) < 2.1)
      e = Math.max(e, .5 + .4 * smooth(2.1, .5, Math.abs(v.x - WISHAT.x)) * smooth(5, 2.2, gap) * smooth(.4, 1.65, gap));
    while (e < 0.95 && eyeBlocked(v.x, v.y + 1 + d * Math.sin(e), v.z + d * Math.cos(e))) e += 0.075;
    if (e >= 0.95) d *= 0.75;
    // rise to look over a crown, if a modest rise is enough; otherwise it is only seen through
    if (hidden(v.x, v.y + 1, v.z, d, e))
      for (let q = e + 0.08; q < 0.98; q += 0.08)
        if (!hidden(v.x, v.y + 1, v.z, d, q) && !eyeBlocked(v.x, v.y + 1 + d * Math.sin(q), v.z + d * Math.cos(q))) {
          e = q;
          break;
        }
    // up at once, down only when the view has stayed clear for a moment: no nodding between two trees
    v.clear = e < v.up - 0.01 ? v.clear + dt : 0;
    if (still || e > v.up || v.clear > 0.4) v.up = e;
    if (still) (v.d = d), (v.e = e), (v.vd = v.ve = 0);
    else glide(v, 'd', 'vd', d, 4.4, dt), glide(v, 'e', 've', v.up, 4.4, dt);
    // Look past the shoulder when the speaker is directly behind the player's head.
    const partner = Bond.on?.k === 'song' ? Bond.on.b : cared?.r ? cared : null,
      behind = b => y.z > b.z && y.z - b.z < 2.6 && Math.abs(y.x - b.x) < 1.1;
    const pair = !y.mv && partner && Math.hypot(y.x-partner.x, y.z-partner.z) < 2.9 ? partner : null;
    if (pair && (pair !== v.partner || v.pairMap !== Peek.ready || Math.abs(y.x-v.px)+Math.abs(y.z-v.pz) > .45)) {
      v.px = y.x; v.pz = y.z;
      v.pairMap = Peek.ready;
      v.pairAngle = pairAngle(y, pair, d, e);
    }
    v.partner = pair;
    const speaker = !pair && Bubbles.list.find(q => q.kind === 'say' && q.body !== y && Town.pals.includes(q.body) && behind(q.body))?.body;
    if (speaker && v.speaker !== speaker) v.side = speaker.x > y.x ? 1 : -1;
    v.speaker = speaker;
    const angle = pair ? v.pairAngle : speaker && !y.mv && v.e < 0.85 && !calm ? v.side * Math.min(1.05, 1.1 - Math.abs(y.x - speaker.x)) : 0;
    if (still || calm) (v.turn = angle), (v.spin = 0);
    else glide(v, 'turn', 'spin', angle, 7, dt);
    // A coin needs the whole arc in frame. Share the view with the kettle
    // and ease round just far enough to clear it when it hides the thrower.
    let x = v.x, z = v.z, turn = v.turn;
    d = v.d;
    e = v.e;
    if (v.toss) {
      const q = v.toss, age = T - q.at;
      if (q.out == null && (y.mv || Math.hypot(y.x - q.x, y.z - q.z) > .32 || pair)) q.out = age;
      const out = Math.min(2.24, q.out ?? Infinity);
      if (age < 0 || age >= out + (calm ? 0 : 1.1)) v.toss = null;
      else {
        const w = calm ? 1 : smooth(0, .76, Math.min(age, out)) * (1 - smooth(out, out + 1.1, age));
        x = lerp(x, WISHAT.x, w * .58);
        z = lerp(z, WISHAT.z, w * .58);
        turn = lerp(turn, q.side, w);
        d = lerp(d, clamp(5.25 / a, 8.5, 13.4), w);
        e = lerp(e, .61, w);
      }
    }
    const sx = Math.sin(turn), sz = Math.cos(turn), up = e - .08;
    eye[0] = x + sx * d * Math.cos(e);
    aimAt[0] = eye[0] - sx * d * Math.cos(up);
    foc[0] = x;
    eye[1] = v.y + 1 + d * Math.sin(e);
    eye[2] = z + sz * d * Math.cos(e);
    aimAt[1] = eye[1] - d * Math.sin(up);
    aimAt[2] = eye[2] - sz * d * Math.cos(up);
    foc[1] = v.y;
    foc[2] = z;
    World.aim(eye, aimAt, foc, v.t > 1.2 ? 1 : 1 - Math.exp(-dt * (4 + 40 * (v.t / 1.2) ** 3)));
  }
  World.leap = () => location.hash === '#test' || $('veil').classList.contains('on') || dawn(); // the camera had to cut to a far place (test pictures stay clear)
  let saw = false; // the camera was in your cafe, from the décor shop
  // Keep the bowl and both faces in the strip between the HUD and the
  // care buttons. Pick the clear side once, so a hop cannot swing the view.
  let petShot;
  function petView(y, b, snap, dt) {
    const w = World.w, h = World.h;
    if (petShot?.pet !== b || petShot.w !== w || petShot.h !== h || petShot.ready !== Peek.ready || view.careChanged) {
      const top = h < 450 ? 62 : 82, bottom = $('care').offsetTop - 14;
      const room = Math.max(.21,(bottom-top)/h), gap = Math.hypot(y.x-b.x,y.z-b.z);
      const d = Math.min(11, Math.max(5.5, 2.35/(.933*room), (gap+1.76)*h/(.84*w)));
      const e = .52, a = pairAngle(y,b,d,e), indoors = inside(y.x);
      const angle = indoors ? clamp(a,-.78,.78) : a;
      const center = .933*(.5-(top+bottom)/(2*h));
      const lift = d*center/(Math.cos(e) + center*Math.sin(e));
      const x = (y.x+b.x)*.5, z = (y.z+b.z)*.5, base = (y.y+b.y)*.5;
      const target = [x,base+.9-lift,z];
      petShot = { pet:b, w, h, ready:Peek.ready, target, focus:[x,base,z],
        eye:[x+Math.sin(angle)*d*Math.cos(e),target[1]+d*Math.sin(e),z+Math.cos(angle)*d*Math.cos(e)] };
      view.careChanged = false;
    }
    view.t = 0;
    view.x = y.x; view.y = y.y; view.z = y.z;
    return World.aim(petShot.eye,petShot.target,petShot.focus,snap ? 1 : 1-Math.exp(-5.2*dt));
  }
  function camera(snap, dt = 0.016) {
    const y = Town.you,
      a = World.w / World.h;
    if(unveiling){
      const {x,z,t,home}=unveiling,w=home?Nest.W:Room.w,u=smooth(.88,2.14,t);
      const d=lerp(Math.max(6.5,3.7/a),Math.max(13,(w+.9)/(.93*a)),u),at=lerp(z,z*.55,u),up=lerp(.38,.69,u);
      return World.aim([x,1+d*up,at+d*Math.sqrt(1-up*up)],[x,1,at],[x,0,at],1);
    }
    if (calm) snap = 1; // less motion: every new view is a cut, never a flight
    if (Photo.on) return (view.t = 0), World.aim(...Photo.view(), 1);
    if (Xmas.on) return (view.t = 0), World.aim(...Xmas.view(), 1);
    if (Eclipse.on) return (view.t = 0), World.aim(...Eclipse.view(a), snap ? 1 : 1 - Math.exp(-2.6 * dt));
    if (Night.on && phase !== 'season') {
      view.t = 0;
      view.x = y.x;
      view.y = y.y;
      view.z = y.z;
      return World.aim(...Night.view(a), snap ? 1 : 1 - Math.exp(-3.4 * dt));
    }
    if (Care.game.on) {
      view.t = 0;
      view.x = y.x;
      view.y = y.y;
      view.z = y.z;
      return World.aim(...Care.view(a), snap ? 1 : 1 - Math.exp(-4 * dt));
    }
    if (Bond.close) {
      view.t = 0;
      return World.aim(...Bond.view(a), snap ? 1 : 1 - Math.exp(-2.6 * dt));
    }
    if (cared && !cared.r && !sheetOn && !talkOn && walk && !$('care').hidden && Math.hypot(cared.x-y.x,cared.z-y.z)<2.65)
      return petView(y,cared,snap,dt);
    petShot = null;
    if ((Nest.here(y.x) || page === 'wear' || fitting) && $('card').hidden && phase !== 'decor') {
      // your house: the whole wall in a wide window, a slice that follows you on a phone; a little lower than in the cafe, to see along the shelves
      const near = smooth(3.6, 1.8, y.z), // closer in front of the shelves
        D = Math.max(9.4 - near * 2.2, Math.min(Nest.W + 1, 9.6 - near * 1.6) / (0.933 * a)) * (a < 1 ? 0.8 : 1),
        room = Math.max(0, (Nest.W + 0.8) / 2 - 0.466 * a * D),
        x = Nest.OX + clamp(y.x - Nest.OX, -room, room),
        z = Math.max(2.4 + (y.z - 2.4) * 0.35, y.z - 3.1); // in the grand house you would stand below the picture near the door
      view.t = 0;
      view.x = y.x;
      view.y = 0;
      view.z = y.z;
      if (page === 'wear' || fitting) {
        const slot = fitting?.slot || wearSlot;
        // dressing: you turn to the camera, the wardrobe is behind your shoulder
        const wide = innerWidth > 899 || a > 1.2,
          d = wide ? 4.7 : 6.8, // a hat stays clear of the numbers above, shoes clear of the sheet below
          tx = y.x + 0.12 - (wide ? 0.215 * a * d : 0),
          ty = y.y + (slot === 'feet' ? .62 : .88) - (wide ? 0 : d * .21);
        y.R.g.rotation.y = y.ry = (slot === 'back' ? Math.PI : 0) - .2 + wearTurn;
        return World.aim([tx - 0.8, ty + d * 0.45, y.z + d * 0.86], [tx, ty, y.z], [y.x, y.y, y.z], snap ? 1 : 1 - Math.exp(-5 * dt));
      }
      const up = a < 0.8 ? 0.68 : 0.5, // steeper on a phone, so that the room fills the height
        zz = z - (a < 0.8 ? 0.2 : 0);
      return World.aim([x, 1.35 + D * up, zz + D * Math.sqrt(1 - up * up)], [x, 1.35, zz], [Nest.OX, 0, 3], snap ? 1 : 1 - Math.exp(-4.7 * dt));
    }
    const see = trying();
    if (see !== saw) (saw = see), (snap = true); // a cut, not a flight from the shop to the cafe
    if (see) {
      // your cafe with the wallpaper or floor you tapped: beside the paper in a wide window, above it on a phone
      const wide = innerWidth > 899,
        cloth = shelfOn === 'cloth' && Room.now.T.find(t => !Room.outside(t.z)),
        bench = shelfOn === 'stoves',
        W = bench ? Room.COUNTER.w * 2 + 1.6 : Room.w + 0.4,
        up = cloth ? .64 : tried.rug ? .84 : shelfOn === 'boards' ? 0.72 : wide ? 0.5 : 0.48,
        d = cloth ? Math.max(6, 4 / a) : wide ? Math.max(bench ? 8.5 : 11.5, W / (0.933 * a * 0.62)) : Math.max(9.5, Math.min(W, 8.6) / (0.933 * a)),
        x = Room.OX + (cloth ? cloth.x : 0) + (wide ? 0.17 * a * d : 0),
        ty = (cloth ? .95 : tried.room ? .45 : shelfOn === 'boards' ? 0.2 : wide ? 1 : 1.8) - (wide ? 0 : d * 0.21),
        z = cloth ? cloth.z : tried.rug ? 7.4 : bench ? 1.6 : shelfOn === 'boards' ? Room.d * 0.42 : Room.d * 0.3;
      return World.aim([x, ty + d * up, z + d * Math.sqrt(1 - up * up)], [x, ty, z], [Room.OX, 0, 3], snap ? 1 : 1 - Math.exp(-5 * dt));
    }
    if (Shops.here(y.x) && $('card').hidden && phase !== 'me') {
      // a shop: like your house. While a shelf is open the camera leans in, and the thing stands beside (or above) the sheet
      // Burl has displays right up to both front corners. Keep the whole room
      // steady while browsing, including the space under the phone controls.
      const work = Shops.id === 'work',
        D = work ? Math.max(11.6, 10.4 / (0.933 * a) + 1.6) : Math.max(8.6, Math.min(Shops.W + 0.9, 9.4) / (0.933 * a)) * (a < 1 ? 0.8 : 1),
        room = Math.max(0, (Shops.W + 0.7) / 2 - 0.466 * a * D),
        x = Shops.OX + (work ? 0 : clamp(y.x - Shops.OX, -room, room)),
        z = 2.3 + (y.z - 2.3) * 0.3;
      view.t = 0;
      view.x = y.x;
      view.y = 0;
      view.z = y.z;
      const s = page === 'shelf' && Shops.stands.find((s) => s.id === shelfOn);
      if (s) {
        const wide = innerWidth > 899,
          d = wide ? 6.2 : 7.4,
          tx = Shops.OX + s.x * 0.86 + (wide ? (s.x > 0 ? -1 : 1) * 0.17 * a * d : 0),
          ty = wide ? 0.95 : 0.95 - d * 0.2,
          tz = s.z * 0.75 + 0.55,
          side = !Shops.theme.seat && s.z < s.at[1] - 0.5 ? Math.sign(s.x - s.at[0]) * 0.38 : 0;
        return World.aim([tx + side * d, ty + d * (side ? 0.65 : 0.56), tz + d * (side ? 0.66 : 0.82)], [tx, ty, tz], [Shops.OX, 0, 3], snap ? 1 : 1 - Math.exp(-5 * dt));
      }
      const up = a < 0.8 ? 0.68 : work ? 0.61 : 0.5,
        zz = work ? (innerHeight < 480 ? 4.9 : 3.9) : z - (a < 0.8 ? 0.2 : 0);
      return World.aim([x, 1.3 + D * up, zz + D * Math.sqrt(1 - up * up)], [x, 1.3, zz], [Shops.OX, 0, 3], snap ? 1 : 1 - Math.exp(-4.7 * dt));
    }
    if (Music.on) return World.aim(...Music.view(a), snap ? 1 : 1 - Math.exp(-3 * dt));
    if (Movein.on) return World.aim(...Movein.view(a), snap ? 1 : 1 - Math.exp(-5 * dt));
    if (Sights.on) return (view.t = 0), World.aim(...Sights.view(a), snap ? 1 : 1 - Math.exp(-2.6 * dt));
    if (Tides.on) {
      view.t=0;
      return World.aim(...Tides.view(a),1);
    }
    if (Oom.on) {
      view.t = 0;
      const [eye, look, focus, zoom, offset] = Oom.view(a);
      return World.aim(eye, look, focus, snap ? 1 : 1 - Math.exp(-5 * dt), zoom, offset);
    }
    if (Oom.greetingOn && walk && !bench && !busy() && !Fish.on && !sheetOn && !talkOn) {
      const picture = Oom.greeting(a);
      if (picture) {
        view.t = 0;
        return World.aim(picture[0], picture[1], picture[2], snap ? 1 : 1 - Math.exp(-3.15 * dt), picture[3]);
      }
    }
    if (Gran.on) return World.aim(...Gran.view(a), snap ? 1 : 1 - Math.exp(-5 * dt));
    if (Fish.on || Projects.busy) {
      view.t = 0;
      view.x = y.x;
      view.y = y.y;
      view.z = y.z;
      return Projects.busy ? World.aim(...Projects.watch(a), snap ? 1 : 1 - Math.exp(-4 * dt)) : Fish.view(snap, dt, a);
    }
    if (walk && !bench && ($('card').hidden || $('card').className === 'tide-note') && phase !== 'title' && phase !== 'fest') return follow(y, a, snap, dt);
    view.t = 0;
    view.x = y.x;
    view.y = y.y;
    view.z = y.z;
    snap = snap ? 1 : 1 - Math.exp(-4.7 * dt);
    if (phase === 'title' || phase === 'season') {
      // from the stream bridge: reeds and flowers close by, the cafe, then the bay and the sleeping islet
      const t = calm ? 0 : Math.sin(T * 0.09),
        w = clamp(a - 0.6, 0, 1);
      // the title: Oom, wide awake, looking in over the beach, with the cafe beside it
      if (phase === 'title') return World.aim([-11 + t * 0.8, 6.4 - t * 0.3, a < 1 ? 2 : -1], [-6.4 + w * 5.5 + t * 0.4, a < 1 ? 3.4 : 4.6, -26], [-6, 0, -20], 1);
      return World.aim([-13.4 + t * 1.6, 7.4 - t * 0.5, 13.6], [0.2 + t * 0.7 - w * 4, 3.1, -12], [-2, 0, -4], 1);
    }
    if (phase === 'decor') return World.aim(...Decorate.view(a), 1);
    if (phase === 'arrive') {
      const k = calm ? 1 : arrival.k,
        q = k < 1 ? 1 - (1 - k) ** 2.2 * (1 + 0.6 * k) : 1, // away at once, then slower and slower
        e = FLY.getPoint(q),
        l = SEE.getPoint(q);
      return World.aim([e.x, e.y, e.z], [l.x, l.y, l.z], [l.x * 0.7 + y.x * 0.3, 0, l.z], 1);
    }
    if (phase === 'me') {
      // face to face; a wide window has the choices on the right, a phone has them below
      const side = a > 1 ? 1.15 : 0,
        cut = mir?.at && a < 1, // he stands beside you, so a little further off
        face = Me.read(mine()),
        closeFace = !cut && a <= 1 && ['eyes','marks','skin'].includes(mir?.tab),
        tall = face.ears === 'rabbit' || ['cloud','buns','bun','quiff','spiky'].includes(face.hair),
        low = a > 1 ? 0.95 : closeFace ? .20 : cut ? -0.75 : tall ? -0.56 : -0.46,
        far = a > 1 ? 4.6 : closeFace ? 3.85 : cut ? 6.6 : tall ? 6.55 : 5.85,
        [gx, gz] = mir?.at || GLASS;
      return World.aim([gx + side * 0.9, y.y + 1.9, gz + far], [gx + side, y.y + low, gz], [gx, y.y, gz], 1);
    }
    if (phase === 'fest')
      return World.aim(a > 1 ? [-7.9, 7.4, -6.2] : [-7.2, 7.6, -5.4], [a > 1 ? -6.2 : -5.6, 1.6 + (a > 1 ? 1.2 : 0), -22], [-5, 1, -14], snap);
    if (bench) return World.aim(bench.cam, bench.look, [bench.mid[0], 1, bench.mid[1]], snap);
    if (Room.here(y.x)) {
      if (Curtain.on) return World.aim(...Curtain.view(a), snap || calm ? 1 : 1 - Math.exp(-3.75 * dt));
      // the room like a doll's house: all of it in a wide window, a slice that follows you on a phone
      const W = Room.w + 1.1,
        yard = Room.far - Room.d,
        dep = Room.d + Room.BACK + yard * (a < 1 ? 1 : 0.35), // a wide window comes along to the terrace
        tall = (dep * 0.62 + 3.3) / 0.8,
        up = a < 0.8 ? 0.74 : 0.7, // steep enough to see the stove over the heads; on a phone more so: the room fills more of the height
        D = Math.max(tall / 0.933, (a < 1 && World.w > 699 ? W + 1.2 : Math.min(W - (a < 1 ? 0.5 : 0), 11)) / (0.933 * a)) + (a < 1 ? 0.5 : 0), // a tablet held upright shows every table, the front row too
        room = Math.max(0, W / 2 - 0.466 * a * D),
        x = Room.OX + clamp(y.x - Room.OX, -room, room),
        z = dep * 0.5 - Room.BACK - 0.35 + (a < 0.8 ? -0.5 : a < 1 ? 0.3 : 0) + yard * (a < 1 ? 0.45 : 0.65) * smooth(Room.d - 3.5, Room.d + 0.5, y.z);
      return World.aim([x, 0.6 + D * up, z + D * Math.sqrt(1 - up * up)], [x, 0.6, z], [Room.OX, 0, z], snap);
    }
    // the cafe as a picture: house on top, three rows of tables, clear of the bars above and the tray below
    // a wide window has no bubbles to fit side by side, so it may come closer
    const wide = clamp((a - 0.9) / 0.4, 0, 1),
      D = clamp(10 / a, 19.2, 27) - wide * (Cafe.stageOf(S.own) > 1 ? 1.4 : 2.4),
      z = (Cafe.deep() ? -5.6 : -6.8) + wide * 1.1;
    World.aim(
      [0, 1.6 + D * 0.6, z + D * 0.8],
      [0, 1.6 - ($('card').hidden ? 0 : 0.1 * D), z],
      [0, 0, -4],
      snap,
    );
  }
  // when you are not in the picture: you hold the camera, Uncle Zak's story or the Christmas card plays, or your own furniture needs the room
  const unseen = () => (Photo.on && !Photo.me) || !!Gran.on || !!Xmas.on || (phase === 'decor' && Decorate.home);
  // every building that stands by now
  const standing = () => {
    const on = { board: 1, home: 1, post: 1, light: 1, bait: 1 };
    for (const id in S.here) if (MOVES[id] && !(Movein.on?.who === id && !Movein.on.up)) on[MOVES[id].house] = 1;
    return on;
  };
  const world = () => inOneGo(worldly());
  function* worldly() {
    if (Xmas.on) {
      // Christmas night, whatever the season is
      if (painted !== 'xmas') World.setEnv({ season: 1, weather: 'snow', t: 0.93 });
      return void (painted = 'xmas');
    }
    // A memory can play in another season without changing the day or the save.
    const memory = Gran.on && !Gran.on.now ? GRANS[Gran.on.i] : null,
      s = (LOOK.season = memory?.season ?? S.paintSeason ?? S.season),
      t = memory ? (s === 3 ? .674 : .225) : dayT(),
      wt = memory ? (s === 1 ? 'snow' : 'sun') : phase === 'title' && !S.started ? 'sun' : S.paintSeason != null ? 'sun' : weather(),
      key = [s, wt, Math.round(t * 160), World.ecl ? [Math.round(World.ecl.k * 50), World.ecl.on && (World.ecl.x + (World.ecl.gem || 0) + World.ecl.tot).toFixed(2)] : ''].join();
    World.windowTime = t; // keep the exact clock for moving shafts of light
    sky = wt === 'rain' ? 1 : wt === 'snow' ? 2 : 0;
    const grown = s * 10 + Cafe.stageOf(S.own); // flowers follow the season, the house follows the room inside
    // Replays change the light and leaves, never the saved room or fittings.
    if (!memory && (dirty || grown !== World.grown)) {
      dirty = false;
      World.grown = grown;
      S.bar = fill(S.bar, plated() ? { ...S, menu: [...S.menu, S.special] } : S, pans); // a bigger room has a longer counter
      World.setTown?.(S.town, (id) => S.town[id] > 0 || (PROJECT[id].lv <= coveLevel() + 2 && knows(PROJECT[id])));
      const rooms = UPGRADES.filter((u) => u.room && S.own[u.id]).length;
      if (S.winAt !== rooms) (S.decor = Fittings.moved(S.decor, S.winAt, rooms)), (S.winAt = rooms);
      const look = { own: S.own, cloth: S.cloth, set: S.tset, chair: S.cset, told: S.told, season: s, wall: WALLS.find((w) => w.id === S.wall) || WALLS[0] },
        o = { ...look, finish:S.tint,machine:tried.machine,set:tried.set||S.tset,chair:tried.chair||S.cset, cloth: tried.cloth || S.cloth, seats: S.seats, tables: tables(), places: S.places, decor: trialFloor(), loose: phase === 'decor' && !Decorate.home, wall: lookOf(WALLS, 'wall'), floor: lookOf(FLOORS, 'floor'), bench: lookOf(COUNTERS, 'bench').id, known: owned().length, pans: owned().filter((d) => ['stove', 'oven'].includes(kitOf(d.id))).length }, // with what you are trying on
        sees = () => JSON.stringify([o, S.decor.map((p) => dryness(p.id))]);
      // a new day or something bought elsewhere changes nothing here: the room stays as it stands. While you decorate it is always set out afresh
      if (o.loose || sees() !== roomIs) {
        yield* World.buildRoom({ ...o, dry: dryness, bar: trialBar(), tint: S.tint });
        if(!trying()){
        const stood = S.decor;
        ({ places: S.places, decor: S.decor } = Room.now); // whatever had to move out of the way
        boxedNow(stood.filter((p) => Decor.BY[p.id] && !S.decor.some((q) => q.id === p.id)));
        Object.assign(o, { places: S.places, decor: S.decor });
        }
        roomIs = o.loose ? '' : sees();
        yield;
      }
      const house = { ...look, name: S.name, mat: Room.now.decor.find((p) => Room.onStep(p))?.id, out: [...Room.now.T, ...Room.now.decor].filter((p) => Room.outside(p.z) && !Room.onStep(p)).map((p) => ({ ...p, z: p.z - Room.d })) },
        is = JSON.stringify(house);
      if (is !== houseIs) (houseIs = is), World.buildCafe(house);
      World.openBait(S.finlo > 2 || !!S.here.finlo); // the boards come off the day he moves in, the shop opens after his lesson
      World.setHomes(standing());
      Fish.show(canFish());
      yield;
      if (Town.you && Nest.here(Town.you.x)) nestNow();
      Decorate.fresh();
      painted = '';
    }
    Room.kits(trialBar(), S.tint);
    board();
    yield;
    if (key !== painted) {
      painted = key;
      World.setEnv({ season: s, weather: wt, t, day: S.dayIn, was: wt === weather() ? WEATHER_BY_SEASON[S.season][S.dayIn - 1] : '' });
    }
  }
  const board = () => Room.menu([...(plated() ? [plated()] : []), ...onMenu()].slice(0, 4).map((d) => ({ id: d.id, name: d.name, price: num(menuCoins(d.id)), stars: Math.min(5, stars(d.id)), best: d.id === S.special && onMenu().length > 1 }))); // the slate on the wall
  const tags = new Map();
  // Keep the recipe badge beside its book, clear of other tappable controls.
  // Retain the offset until blocked so the target stays still under a finger.
  const studyOffsets = [[0, 0], [0, -28], [28, -22], [-28, -22], [42, 0], [0, -58], [-42, 0], [43, -52], [-43, -52], [0, 34], [0, -86], [-68, -42], [66, -42]];
  // On a full shift both rows above the stove may already be occupied.
  // Check a wider arc for the recipe badge, remembering the last clear spot.
  for(let r=70;r<=210;r+=35)
    for(let i=0;i<16;i++) studyOffsets.push([Math.round(r*Math.cos(i*Math.PI/8)),Math.round(r*Math.sin(i*Math.PI/8))]);
  function studySpot() {
    const [a, b, c] = Study.AT, [x, y] = World.project(Room.OX + a + 0.35, b + 1.43, c),
      prev = tags.get('study')?.slot || 0;
    let best = -Infinity, slot = 0, pos;
    for (let i = -1; i < studyOffsets.length; i++) {
      if (i === prev) continue;
      const k = i === -1 ? prev : i, [dx, dy] = studyOffsets[k],
        px = clamp(x + dx, 30, World.w - 30), py = clamp(y + dy, 106, World.h - 100);
      let space = 100;
      for (const [key, e] of tags) {
        if (key === 'study' || e.seen !== T) continue;
        const r = key[0] === 'c' ? 62 : 51;
        space = Math.min(space, Math.max(Math.abs(px - e.tx), Math.abs(py - e.ty)) - r);
      }
      if (space > best) {
        best = space;
        pos = [px, py];
        slot = k;
        if (space >= 0) break;
      }
    }
    return [pos[0], pos[1], slot];
  }
  // one press of a bubble counts once, whichever event brought the news that the finger is gone
  function press(e) {
    e.used = true;
    e.fn?.();
  }
  // still on the bubble, or just beside it: a thumb rolls while it presses
  function onTag(e, x, y) {
    const r = e.getBoundingClientRect(),
      m = 18;
    return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
  }
  function labelTag(e, text) {
    if (e.title !== text) e.setAttribute('aria-label', (e.title = text));
  }
  function tag(key, x, y, cls, html, fn, style) {
    if (Room.here(Town.you?.x ?? 0) && x > -70 && x < World.w + 70) x = clamp(x, 30, World.w - 30); // a table by the wall keeps its bubble on the screen
    let e = tags.get(key);
    if (!e) {
      e = document.createElement('button');
      e.addEventListener('pointerdown', (v) => {
        v.preventDefault();
        v.stopPropagation();
        Sound.start();
        if (sheetOn || talkOn) return (e.used = true);
        e.used = false;
        if (canWalk()) fishPress() ? (e.used = true) : hold(v, e); // a drag that starts on a bubble and leaves it still walks
        else press(e);
      });
      e.addEventListener('click', (v) => {
        if ((!v.detail || !e.used) && !sheetOn && !talkOn) press(e);
      });
      tags.set(key, e);
      $('tags').append(e);
    }
    e.fn = fn;
    e.tx = x;
    e.ty = y;
    e.seen = T;
    if (e.h !== html) {
      e.h = html;
      e.innerHTML = html;
      icons(e);
    }
    if (e.className !== cls) e.className = cls;
    // told to the page only when it changed, a tenth of a dot is the least that counts
    const at = Math.round(x * 10) * 1e6 + Math.round(y * 10);
    if (e.at !== at) (e.at = at), (e.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`); // not transform, so that a bubble can grow and shake in place
    if (style && e.p !== style) e.style.setProperty('--p', (e.p = style));
  }
  // The big buttons sit still at the bottom: a label that would slide under one of them stops above it
  let fixed = [], fixedW, fixedH, fixedOpen,
    fixedT = 0;
  function above(x, y, half) {
    const open = phase === 'open';
    if (T > fixedT || T < fixedT - 1 || World.w !== fixedW || World.h !== fixedH || open !== fixedOpen) {
      fixedT = T + 0.2;
      fixedW = World.w;
      fixedH = World.h;
      fixedOpen = open;
      fixed = ['deco', 'main', 'cafeBtn', 'act', 'menuBtn', 'snap', 'sweep'].map((i) => $(i)?.offsetWidth && $(i).getBoundingClientRect()).filter(Boolean);
      const c = $('care'); // where the tray will rest, also while it still slides up
      if (c.offsetWidth) fixed.push({ left: (World.w - c.offsetWidth) / 2, right: (World.w + c.offsetWidth) / 2, top: c.offsetTop, bottom: c.offsetTop + c.offsetHeight });
      fixed.sort((a, b) => b.top - a.top);
    }
    for (const r of fixed) if (x + half > r.left - 4 && x - half < r.right + 4 && y - 4 > r.top && y - 50 < r.bottom) y = r.top - 2;
    return Math.max(y, 122); // and never under the top row
  }
  let warmth = 0,
    lightT = 0;
  const wait = []; // guests with a bubble, this frame
  // People in the cafe step round each other. Only where they are drawn moves aside (sx, sz), never where they really are:
  // so nobody can get stuck, and nobody comes late.
  const ROOM3 = 0.8, // this far apart they pass
    AHEAD = 1.8, // and this far ahead they begin to make room
    there3 = [];
  function giveWay(dt) {
    there3.length = 0;
    for (const b of Town.crew) there3.push(b);
    for (const c of folk) there3.push(c.b);
    const n = there3.length,
      ease = 1 - Math.exp(-dt * 9);
    for (let i = 0; i < n; i++) {
      const b = there3[i],
        hx = Math.sin(b.ry),
        hz = Math.cos(b.ry);
      let ox = 0,
        oz = 0;
      if (!b.sit)
        for (let j = -1; j < n; j++) {
          const o = j < 0 ? Town.you : there3[j];
          if (o === b) continue;
          const dx = b.x - o.x,
            dz = b.z - o.z,
            d = Math.sqrt(dx * dx + dz * dz);
          if (d >= (b.mv ? AHEAD : ROOM3)) continue;
          const alone = j < 0 || o.sit || (b.mv && !o.mv); // the other one stays where they are
          if (!alone && !b.mv && o.mv) continue;
          let ax = hz, // to the left of where they are going
            az = -hx,
            l = dx * ax + dz * az;
          if (!b.mv && d > 0.05) (ax = dx / d), (az = dz / d), (l = d);
          // face to face both step to their own right; one behind the other they go to different sides
          const s = Math.abs(l) > 0.04 ? Math.sign(l) : o.mv && hx * Math.sin(o.ry) + hz * Math.cos(o.ry) < 0 ? -1 : i > j ? 1 : -1,
            along = Math.sqrt(Math.max(0, d * d - l * l)),
            m = Math.max(0, ROOM3 * (1 - smooth(ROOM3, AHEAD, along)) - Math.abs(l)) * (alone ? 1 : 0.5) * s;
          ox += ax * m;
          oz += az * m;
        }
      const q = Math.sqrt(ox * ox + oz * oz);
      if (q > ROOM3) (ox *= ROOM3 / q), (oz *= ROOM3 / q);
      // not into a table: the other side then, or a smaller step
      if (q && Room.shut(b.x + ox, b.z + oz, 0.16)) {
        if (!Room.shut(b.x - ox, b.z - oz, 0.16)) (ox = -ox), (oz = -oz);
        else if (!Room.shut(b.x + ox / 2, b.z + oz / 2, 0.16)) (ox /= 2), (oz /= 2);
        else ox = oz = 0;
      }
      b.sx = (b.sx || 0) + (ox - (b.sx || 0)) * ease;
      b.sz = (b.sz || 0) + (oz - (b.sz || 0)) * ease;
    }
  }
  function draw(dt) {
    if (resized) size(), Stars.size(), (fixedT = 0), sheetOn && page === 'map' && sheet('map'); // the map is a picture of its own: drawn anew, or it is stretched
    if (Stars.on) return Stars.tick(dt); // the sky fills the screen, so the town need not be drawn
    const t = T;
    world();
    camera(turned ? 1 : 0, dt);
    turned = false;
    const you = Town.you;
    if (phase !== 'open' && phase !== 'arrive' && phase !== 'me' && !walk && you.path.length && Town.go(you, dt, 10)) you.ry = 0;
    if (you.turn && you.turn < T) you.turn = you.ry = 0;
    Town.pose(you, t, dt, { sweep: you.sweep, happy: you.cheer > t || (phase === 'fest' && fest.to > 0.9), carry: held.length > 0 || !!armful(you) });
    passTick(dt);
    giveWay(dt);
    if (you.sweep) Detect.hold(you, you.sweep);
    mood(you, dt);
    Outdoors.tools(you);
    Night.pose();
    for (const b of Town.crew) {
      b.mv = b.path.length && !(b.hold > 0) ? 1 : 0;
      Town.pose(b, t, dt, Crew.look(b, dt, bagBy === b, b.duty.role === 'clean' && b.duty.d?.tb === undefined));
      Crew.hold(b);
    }
    if (phase === 'open') {
      Study.draw(S.study, t, lifted?.t, lifted?.id);
      Room.hob(pans.map((p) => p && { dish: p.dish, k: p.t / p.len, flip: p.flip, burnt: panState(p) === 'burnt' }), t, dt);
      Room.pass(ready);
      Room.dirt(soil);
      Room.rubbish(S.bin / BIN_FULL, bagBy ? [bagBy.x + Math.sin(bagBy.ry) * 0.42, 0.42, bagBy.z + Math.cos(bagBy.ry) * 0.42] : null, dt, t);
      if ((lightT -= dt) < 0) {
        lightT = 1.5;
        Room.light(World);
      }
    }
    // the windows at home and in the shops show what time it is
    if (inside(you.x) && (lightT -= dt) < 0) (lightT = 1.5), (Nest.here(you.x) ? Nest : Shops).light();
    if (run) Shove.tick(dt, folk, soil), Together.tick(dt, folk, about(), S.total, soil), Naps.tick();
    Banter.tick(dt, folk);
    Curls.tick(dt);
    for (const c of folk) {
      Service.guest(c, dt);
      Town.pose(c.b, t, dt, {
        happy: c.b.sit && (c.st === 'ready' || (c.st === 'eat' && c.t < 0.47)),
        face: c.st === 'eat' ? (c.t > 1.5 && !c.b.act && !c.said ? 'eat' : '') : c.sad ? 'sad' : c.w > 12 ? 'sleepy' : '',
      });
    }
    Service.tick(dt, folk, phase === 'open' ? pans.map((p) => (p && !Cooking.cold(p.dish) ? panState(p) : '')) : [], landed);
    if ((trailT -= dt) < 0) {
      trailT = 0.24;
      for (const b of [you, ...Town.crew]) for (const [i, f] of (b.trays || []).entries()) f.parent && (f.getWorldPosition(tray3), Service.trail(tray3.x, tray3.y + 0.35, tray3.z, b.dishes[i]));
      if (Room.here(you.x)) for (let i = 0; i < ready.length && i < 4; i++) if (Math.random() < 0.4) Service.trail(Room.OX + Room.PASS(i)[0], Room.COUNTER.top + 0.45, Room.PASS(i)[1], ready[i].dish); // hot plates on the slate
    }
    if (!run?.shut) {
      const warm = phase === 'open' ? (run.rush > 0 ? 3 : flow >= 8 ? 2 : flow >= 3 ? 1 : 0) : 0;
      if (warm !== warmth) $('glow').className = 'w' + (warmth = warm);
    } else warmth = -1;
    if (Movein.on) Town.pose(Movein.on.b, t, dt);
    for (const b of [...Gran.folk(), ...Xmas.folk()]) Town.pose(b, t, dt);
    Gran.move(t);
    Noses.tick(dt, t, {
      on: phase === 'morning' && S.total > 0 && !(run?.day === S.total) && !['rain', 'snow'].includes(weather()) && clock < DAY_LEN * 0.6,
      day: S.total,
      looks: LOOKS,
      you,
      open: $('veil').classList.contains('on') || clock < 1.5,
    });
    for (const b of Town.pals) if (b.fest) Town.pose(b, t, dt, { happy: fest?.to > 0.7 });
    Town.live(t, dt);
    if (Decorate.on) phase === 'decor' ? Decorate.tick(dt) : Decorate.close();
    Fish.draw();
    const base = Oom.pose(dt, S.oom.n, { t, night: Eclipse.on ? 0 : World.night || 0, /* wide awake for the eclipse */ still: Gran.on && !Gran.on.now, title: phase === 'title', floor: S.year ? 0.3 : 0 });
    if (fest) {
      const ey = [0, 0];
      fest.p += (fest.to - fest.p) * Math.min(1, dt * 1.6);
      World.oom.p = Math.max(base, fest.p);
      for (const i of [0, 1]) {
        fest.eo[i] += ((fest.to > 0.5 || S.year ? fest.eyes[i] : 0) - fest.eo[i]) * Math.min(1, dt * 1.6);
        ey[i] = fest.eo[i] * (Math.sin(t * 0.9) > 0.985 ? 0.1 : 1);
      }
      World.oom.eyes = ey;
    }
    World.floats.visible = !!fest;
    you.R.g.visible = !unseen();
    World.near.userData.k = phase === 'fest' ? 13 : 6;
    World.near.position.set(...(unveiling ? [unveiling.x,3,unveiling.z-1] : phase === 'fest' ? [-5, 3, -13] : Room.here(you.x) || trying() ? [Room.OX, 3.6, 5.4] : Nest.here(you.x) ? [Nest.OX - 1.6, 2.8, 4] : Shops.here(you.x) ? [Shops.OX + Shops.theme.lampAt[0], ...Shops.theme.lampAt.slice(1)] : walk || phase === 'arrive' || phase === 'me' ? [you.x + 0.8, you.y + 3, you.z + 1.4] : [-5, 3.2, 3.5]));
    const cut = U.uCut.value;
    U.uCutY.value = you.y + 0.3;
    U.uCutZ.value = 999;
    U.uCutN.value = walk && !inside(you.x) ? 5.2 : 8.6;
    World.treeSight(World.cam.position, walk && !inside(you.x) && !Photo.on && !Sights.on && !Gran.on && !petShot ? you.y+.85 : null);
    Peek.houses(World.cam.position, dt, walk && !Doors.busy && !bench && !Photo.on && !inside(you.x), you);
    if (walk && !bench && !Photo.on && ($('card').hidden || $('card').className === 'tide-note') && !inside(you.x)) {
      const q = World.project(you.x, you.y + 1, you.z),
        pr = World.R.getPixelRatio();
      const k = Doors.busy ? 0 : Peek.look(you.x, you.y, you.z, World.cam.position, dt); // the wall you walk through stays shut
      cut.set(q[0] * pr, (World.h - q[1]) * pr, Math.max(1.5, 150 * pr * k), k ? World.cam.position.distanceTo(you.R.g.position) - 1.3 : 0);
      // Keep the terrace beneath the roof cutaway, including the boards
      // above the lower beach path.
      if (World.cafeHouse?.userData.gone > 0) U.uCutY.value = Math.max(U.uCutY.value, 1.42);
      if (Math.abs(you.x) > 8 || you.z < -9 || you.z > 2) U.uCutZ.value = you.z + 1; // on the cafe deck there is nothing below to look through
      // During the approach, preserve the bowl even if the kettle has to fade.
      if (Math.abs(you.x - WISHAT.x) < 2.4 && you.z > WISHAT.z - 5 && you.z < WISHAT.z) {
        U.uCutY.value = you.y + .76;
        U.uCutZ.value = WISHAT.z + 1.6;
      }
    } else {
      cut.set(-9, -9, 1.5, 0);
      U.uCutY.value = Photo.on || Oom.on?.visit || Tides.on ? 99 : Night.on ? 9 : 3; // in bed the camera is close, and the wall stays whole
      if (phase === 'fest') {
        // the cafe must not stand between you and everyone on the sand
        const q = World.project(-4.6, 1.2, -13.6),
          pr = World.R.getPixelRatio();
        cut.set(q[0] * pr, (World.h - q[1]) * pr, 420 * pr, 11.4);
        U.uCutY.value = 0.95;
      }
      if (Gran.on?.i === 0) {
        // behind your house a roof stands close to the camera: it must not cover her story
        const [x, z] = Gran.on.at,
          h = World.y(x, z),
          q = World.project(x, h + 1, z),
          pr = World.R.getPixelRatio();
        cut.set(q[0] * pr, (World.h - q[1]) * pr, 1.4 * Math.max(World.w, World.h) * pr, World.away(x, h + 1, z) - 2.6);
        U.uCutY.value = h + 0.3;
        U.uCutZ.value = z + 2.6;
      }
    }
    World.shadowR = Room.here(you.x) || inside(you.x) ? 11 : walk ? 15 : 19;
    World.inside(!!unveiling || trying() || Room.here(you.x) || (inside(you.x) && !outThere())); // the special is picked with the cafe in view, wherever you are
    if (petShot && cared === petShot.pet && !Photo.on && !Care.game.on)
      World.you(petShot.focus[0],petShot.focus[2],petShot.eye,true);
    else World.you(you.x, you.z, Photo.on && Photo.me && !inside(you.x) ? Photo.eye : null, !!Photo.company);
    Tides.draw(t,S,tideHour(),onCoast(),!inside(you.x) && !Room.here(you.x),calm,you);
    World.render(t, Gather.draw);
    if (Tides.on) Tides.place();
    if (Gran.on) Scrapbook.expose(Gran.on);
    Bubbles.place(!!Eclipse.on);
    /* bubbles over heads */
    if (phase === 'open') {
      wait.length = 0;
      for (const c of folk) if (['order', 'talk', 'cook'].includes(c.st)) wait.push(c);
      // One prompt, starting with a seat that can be freed. All other
      // plates and spills are still directly tappable in the world (inner).
      // Keep a progress ring on every scrub in progress.
      const available = (d) => !(d.from > T && d.from < T + 2);
      const next = soil.find((d) => available(d) && d.tb !== undefined) || soil.find(available);
      for (const d of soil) {
        d.px = undefined;
        if (!available(d) || (d !== next && !(d.k > 0) && !jobs.some((j) => j.o === d))) continue;
        const q = World.project(d.x, d.tb === undefined ? 0.55 : 1.25, d.z);
        d.px = clamp(q[0], 30, World.w - 30);
        d.py = above(d.px, Math.min(q[1] + 24, World.h - 6), 24) - 24;
      }
      Service.place(wait, folk, you, 62, World.h - 20, dt, busyKitchen(), soil);
      for (const c of wait) {
        const mine = fits(c),
          collect = !mine && c.st === 'cook' && ready.some(p => p.c === c),
          up = c.nextUp || jobs.some((j) => j.o === c || j.deliver === c),
          mood = c.w < 17 ? '' : c.w < 34 ? ' slow' : ' late';
        tag(
          'c' + c.id,
          c.hx + c.ox,
          c.hy + c.oy,
          'bub ' + (collect ? 'ready' : c.st === 'cook' && !mine ? 'soon' : 'order') + (mine ? ' mine' : '') + mood + (c.lucky ? ' lucky' : '') + (up ? ' up' : '') + (c.st === 'order' && allBusy(c.dish) && !mine ? ' wait' : '') + (nope['c' + c.id] > T ? ' nope' : ''),
          `<i data-i="food:${c.dish}:58"></i>` + (collect ? '<span aria-hidden="true" class="pickup">✓</span>' : ''),
          () => hitTable(c),
        );
        const e = tags.get('c' + c.id),
          tail = clamp(-c.ox * 0.55, -17, 17).toFixed(0) + 'px';
        if (e.tail !== tail) e.style.setProperty('--tail', (e.tail = tail));
        const verb = mine ? 'Serve' : collect ? 'Pick up and serve' : c.st === 'cook' ? 'Check' : 'Make';
        labelTag(e, (c.sad ? 'Waiting a long time. ' : '') + verb + ' ' + D[c.dish].name);
      }
      // a dial on the front of the stove for every pan
      lineUp();
      for (let i = 0; i < pans.length; i++) {
        const p = pans[i];
        if (!p) continue;
        const st = panState(p),
          [x, y] = dial(i),
          w = windowLen(i);
        tag(
          'r' + i,
          x,
          y,
          'dial ' + st + (p.turned ? ' turned' : '') + (nope['r' + i] > T ? ' nope' : '') + (jobs.some((j) => j.k === 'ring' && j.i === i) ? ' up' : ''),
          `<svg viewBox="0 0 24 24">${{ cue: kitOf(p.dish) !== 'stove' ? '<path d="M9 13V5.500a2 2 0 0 1 4 0V11l5.500 1.500v4L16 21h-5.500L5 15.200 6.800 13.500 9 15z"/>' : '<path d="M5 13a7 7 0 0 1 12.500-5M18 3v5.500h-5.500M19 12a7 7 0 0 1-12.500 4.500M6 21v-5h5"/>', gold: '<path d="M12 19V6M6 11.500L12 5l6 6.500"/>', brown: '<path d="M12 5v9M12 18.500v.1"/>', burnt: '<path d="M6 6l12 12M18 6L6 18"/>', raw: p.turned ? '<path d="M5 13l4.500 4.500L19 7"/>' : '' }[st]}</svg>`,
          () => hitRing(i),
          (st === 'gold' ? 100 * (1 - (p.t - p.len) / w) : clamp(p.t / p.len, 0, 1) * 100).toFixed(1) + '%',
        );
        labelTag(tags.get('r' + i), D[p.dish].name + ' · ' + ({ cue: 'Tap now', gold: 'Just right', brown: 'Take off', burnt: 'Clear pan', raw: 'Cooking' })[st]);
      }
      for (const d of soil) {
        if (d.px === undefined) continue;
        const key = 'd' + d.id, selected = jobs.some((j) => j.o === d);
        tag(key, d.px, d.py, 'mop scrub' + (selected ? ' up' : ''), '<i data-i="icon:sponge:36"></i>', () => hitDirt(d), (d.k * 100).toFixed(0) + '%');
        labelTag(tags.get(key), d.tb === undefined ? 'Clean the floor' : 'Clean the table');
      }
      for (const c of folk)
        if (Naps.cold(c)) {
          const [x, y] = World.project(c.b.x, c.b.y + c.b.R.tall * 0.55, c.b.z);
          tag('nap', x, above(x, y + 24, 24) - 24, 'mop' + (jobs.some((j) => j.k === 'tuck') ? ' up' : ''), '<i data-i="icon:blanket:36"></i>', () => hitTable(c), '100%');
          labelTag(tags.get('nap'), 'Tuck in with a blanket');
        }
      if (S.bin >= BIN_FULL * 0.75 && !bagBy) {
        const [a, b] = Room.BIN(),
          [x, y] = World.project(a, 1.25, b);
        tag('bin', x, above(x, y + 24, 24) - 24, 'mop' + (binFull() ? ' full' : '') + (nope.bin > T ? ' nope' : '') + (jobs.some((j) => j.k === 'bin') ? ' up' : ''), '<i data-i="icon:bin:36"></i>', hitBin, ((S.bin / BIN_FULL) * 100).toFixed(0) + '%');
      }
      if (tags.has('bin')) labelTag(tags.get('bin'), 'Empty the bin');
      // thirsty plants ask for a drink
      for (const p of dryPlants()) {
        const a = plantAt(p),
          [x, y] = World.project(a[0], a[1] + 1.1, a[2]);
        const pair = samePots(p);
        tag('p' + p.id, x, y, 'mop' + (jobs.some(j => j.k === 'water' && pair.includes(j.o)) ? ' up' : ''), '<i data-i="icon:can:36"></i>', () => todo({ k: 'water', o: p }), '0%');
        labelTag(tags.get('p' + p.id), (pair.length > 1 ? 'Water both plants · ' : 'Water ') + Decor.BY[p.id].name);
      }
      // the recipe you are finding out, on the counter
      if (S.study) {
        const [x, y, slot] = studySpot(),
          ok = Study.done(S.study);
        tag('study', x, y, 'mop study' + (ok ? ' ok' : '') + (jobs.some((j) => j.k === 'lid' || j.k === 'read') ? ' up' : ''), `<i data-i="${ok ? 'icon:tray' : 'food:' + S.study.id}:36"></i>${ok ? '' : '<span><i data-i="icon:book:18"></i></span>'}`, openStudy, (Study.part(S.study) * 100).toFixed(1) + '%');
        const label = ok ? 'Lift the lid' : (readWhy(S.study) || jobs.some(j => j.k === 'read') ? 'Research progress for ' : 'Read to research ') + D[S.study.id].name;
        const button = tags.get('study');
        button.slot = slot;
        if (button.title !== label) button.setAttribute('aria-label', (button.title = label));
      }
    }
    if (walk && !bench && phase !== 'title') {
      if (inside(you.x) && page !== 'shelf' && $('card').hidden && !$('veil').classList.contains('on')) {
        const R = Shops.here(you.x) ? Shops : Nest,
          [ox, oy] = World.project(R.OX, 0.1, R.D + 0.7);
        // labels keep clear of each other, of the big buttons, of an open tray and of the owner's heart: each takes the nearest free height
        let found = true; // did the last one find a free place?
        const taken = [],
          clear = (x, y, w) => above(x, y, w) === y && !taken.some((q) => Math.abs(q.x - x) < q.w + w + 6 && Math.abs(q.y - y) < q.h),
          room = (x, y, w) => {
            y = above(x, Math.min(y, World.h - 2), w);
            found = clear(x, y, w);
            if (!found) {
              let best = null;
              for (const q of taken)
                for (const v of [q.y - q.h, q.y + q.h]) {
                  const u = above(x, v, w);
                  if ((best === null || Math.abs(u - y) < Math.abs(best - y)) && clear(x, u, w)) best = u;
                }
              found = best !== null;
              y = best ?? y;
            }
            return y;
          };
        if (Town.host) {
          const [x, y] = World.project(Town.host.x, Town.host.y + Town.host.R.tall + 0.45, Town.host.z);
          taken.push({ x, y, w: 22, h: 50 });
        }
        // the way out: it stays on the screen, also when the door itself is behind the buttons
        // the big button often says it already, and a pointing hand needs the room
        if (!Care.game.on && Math.hypot(you.x - R.OX, you.z - R.D + 0.9) > 1.2 && near?.word !== 'Go out' && !['again', 'open', 'bed'].includes(Guide.on)) {
          const x = clamp(ox + (R === Nest && World.w < 700 ? 46 : 0), 70, World.w - 70);
          const ey = room(x, Math.min(oy, World.h - (World.w < 700 ? 118 : 40)), 56);
          taken.push({ x, y: ey, w: 56, h: 42 });
          tag('exit', x, ey, 'shelf exit', '<i data-i="icon:house:26"></i>Go out', goOut);
        }
        for (const s of Shops.here(you.x) && !Care.game.on ? standsNow() : []) {
          // what stands where, and a dot where something new can be paid
          // At the sides of the workshop a label above one model can steal taps
          // on the row behind. Keep it on its own side at the height of the prop.
          const side = Shops.id === 'work' && s.z > 2;
          const [x, y, f] = World.project(Shops.OX + s.x, side ? s.y : s.y + (s.up ?? 1), s.z);
          const startHere = s.id === 'tables' && T < pointTables && firstTableTrip();
          const word = startHere ? 'Tables first' : s.short || s.word;
          const half = 34 + word.length * 4.6; // half the label, so that it never leaves the screen
          if (!f) continue;
          // In a short room, leave a little sky above the animals for their hearts.
          const byPen = s.id === 'pets' && World.h < 480 && World.w > World.h;
          const offset = side ? Math.sign(s.x) * Math.min(74, half + 8) : byPen ? -84 : 0;
          const lx = clamp(x + offset, half, World.w - half);
          const ly = room(lx, side ? y + (s.z > 5 && World.h >= 480 ? 47 : 22) : y, half);
          if (cared && (!found || Math.abs(ly - y) > 34)) continue; // the owner's tray takes their room: they are back when it closes
          taken.push({ x: lx, y: ly, w: half, h: 42 });
          tag('s' + s.id, lx, ly, startHere ? 'shelf first' : 'shelf', `<i data-i="${s.pic}:26"></i>${word}`, () => toStand(s.id));
        }
      }
      if(Bond.on?.k==='race' && Bond.on.at){
        const [a,b]=Bond.on.at,[tx,ty]=World.project(a,World.y(a,b)+1,b);
        const side=tx<52?'← ':tx>World.w-52?'→ ':ty<98?'↑ ':ty>World.h-130?'↓ ':'';
        tag('raceGoal',clamp(tx,52,World.w-52),clamp(ty,98,World.h-130),'shelf raceMark',side+'Finish',()=>{if(Bond.on?.k==='race')reach(a,b,.35)});
      }
      for (const b of Town.host ? [Town.host] : Town.pals)
        if ((b.r || b.k) && b.R.g.visible && Math.hypot(b.x - you.x, b.z - you.z) < 13) { // Life hides whoever is right before the camera: no heart over bare grass
          const E = S.errand && !S.errand.done && S.errand.who === b.r?.id;
          const F = b.r?.id === 'finlo' && (S.finlo === 2 || (S.finlo === 1 && !S.chatted.includes('finlo'))),
            P = S.letter?.to === (b.r || b.k).id,
            present = Life.gifter === b,
            G = b.r && (present || storyDue(b.r));
          if (b === cared) continue;
          if ((E || F || P || G || (b.r && !S.chatted.includes(b.r.id))) && !Bubbles.over(b)) {
            const [x, y, f] = World.project(b.x, b.y + b.R.tall + 0.45, b.z);
            if (f)
              tag(
                'p' + (b.r?.id || b.k.id),
                x,
                y,
                'say' + (E || F || P || present ? ' ask' : G ? ' story' : ''),
                P
                  ? '<span><i data-i="gift:letter:36"></i></span>'
                  : F
                  ? `<span><i data-i="icon:${S.finlo > 1 ? 't-rod' : 'tray'}:36"></i></span>`
                  : E
                  ? `<span><i data-i="icon:${itemPic(S.errand.item, S.season)}:36"></i>${S.errand.n}</span>`
                  : present
                  ? '<span role="img" aria-label="A present"><i data-i="icon:parcel:36"></i></span>'
                  : G
                  ? `<span role="img" aria-label="A story from ${esc(b.r.name)}">•••</span>`
                  : '<span>♥</span>',
                b.host ? toHost : greets(b) ? () => Town.hello(b) : () => reach(b.x, b.z, 1.7, () => Town.talk(b), b),
              );
          }
        }
    }
    // hungry or thirsty: a bowl over its head
    const m = Pets.mate;
    if (cared) cared.wait = Math.max(cared.wait || 0, 1.5); // whoever's card is open stays with you
    if (cared && (!canWalk() || Math.hypot(cared.x - you.x, cared.z - you.z) > 2.6 || dest)) {
      // walking off: they see you out
      if (cared.r && canWalk() && dest?.o !== cared && !(cared.act && !cared.act.startsWith('g-ear-'))) Greet.play(cared, 'bye');
      careOff();
    }
    if (cared?.r) Greet.listen(cared);
    if (m && walk && !bench && !cared && !Shops.here(you.x) && !Care.game.on && !Fish.on && canWalk() && !(fedNow() && sipNow()) && !Bubbles.over(m)) {
      const [x, y, f] = World.project(m.x, m.y + m.m.tall + 0.35, m.z);
      if (f) {
        tag('pet', x, y, 'say ask petNeed', `<span><i data-i="care:${fedNow() ? 'water' : 'kib'}:36"></i></span>`, () => reach(m.x, m.z, 1.1, () => stroke(m), m, [m.x, m.z]));
        const btn = tags.get('pet'), label = (fedNow() ? 'Water for ' : 'Feed ') + pet().name;
        if (btn.title !== label) btn.setAttribute('aria-label', (btn.title = label));
      }
    }
    for (const [k, e] of tags)
      if (e.seen !== T && joy?.src !== e) {
        e.remove();
        tags.delete(k);
      }
    if (phase === 'open') TableTalk.place(tags, Look.textSize, sheetOn || talkOn || !$('card').hidden || !$('memo').hidden || !!run.shut);
    showNear(you);
    showLit();
    // nothing to draw on top: take the whole layer away, a phone pays for every see-through one
    const busy = bits.length + floats.length + wings.length > 0 || !!joy?.on;
    if (busy !== fxOn) {
      fxOn = busy;
      fx.style.display = busy ? '' : 'none';
      g.clearRect(0, 0, fx.width, fx.height);
    }
    if (!busy) return;
    g.clearRect(0, 0, fx.width, fx.height);
    for (const b of bits) {
      g.globalAlpha = 1 - b.t;
      g.fillStyle = b.c;
      g.beginPath();
      g.arc(b.x, b.y, b.r * (1.6 - b.t), 0, TAU);
      g.fill();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    let lastFont = '';
    for (const f of floats) {
      g.globalAlpha = clamp(2 - f.t * 1.5, 0, 1);
      const big = calm ? 1 : f.t < 0.28 ? 0.5 + Math.sin((f.t / 0.28) * 2.2) * 0.75 : 1 + Math.exp((0.28 - f.t) * 14) * 0.1; // pops up, then settles
      // the letters keep their size and the canvas grows: a new size of font in every picture is slow
      const font = `${f.z}px "Yusei Magic","Kiwi Maru",sans-serif`;
      if (font !== lastFont) g.font = lastFont = font;
      g.lineWidth = 5 / big;
      g.strokeStyle = '#1f4657';
      f.w ||= g.measureText(f.s).width; // measured once: it is slow
      const w = (f.w * big) / 2 + 8,
        x = clamp(f.x, w, World.w - w),
        y = f.y - f.t * 34;
      g.setTransform(big, 0, 0, big, x, y);
      g.strokeText(f.s, 0, 0);
      g.fillStyle = f.c;
      g.fillText(f.s, 0, 0);
    }
    if (floats.length) g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    for (const w of wings) {
      // up and over to the bag, a little smaller on the way
      const e = w.t * w.t * (3 - 2 * w.t),
        z = 40 - 12 * e;
      g.drawImage(w.c, lerp(w.x, bagAt[0], e) - z / 2, lerp(w.y, bagAt[1], e) - Math.sin(e * Math.PI) * 46 - z / 2, z, z);
    }
    if (joy?.on) {
      g.fillStyle = '#1f465726';
      g.beginPath();
      g.arc(joy.x, joy.y, STICK + 8, 0, TAU);
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#ffffffb0';
      g.stroke();
      g.fillStyle = '#fffdf6e6';
      g.beginPath();
      g.arc(joy.x + joy.px, joy.y + joy.py, 25, 0, TAU);
      g.fill();
    }
  }

  /* ---------- input ---------- */
  const keys = {},
    STICK = 50, // thumb travel in px for full speed
    DEAD = 9;
  const buzz = (ms) => {
    try {
      if (!calm) navigator.vibrate?.(ms);
    } catch {}
  };
  const busy = () => !!Xmas.on || !!Eclipse.on || !!Music.on || Projects.busy || !!Movein.on || !!Gran.on || !!Oom.on || Tides.on || Sights.on || !!Night.on || Photo.on;
  const canWalk = () => walk && !Doors.busy && !$('veil').classList.contains('on') && !Stars.on && !Care.game.on && !['sit', 'song'].includes(Bond.on?.k) && !sheetOn && !talkOn && !busy() && phase !== 'title' && phase !== 'open' && phase !== 'fest' && phase !== 'me' && $('card').hidden;
  /* pictures for the big button */
  const HANDS = {
    talk: '<path d="M5 8c0-3 2-5 5-5h12c3 0 5 2 5 5v8c0 3-2 5-5 5h-7l-6 6v-6c-3 0-4-2-4-5z" fill="#fffdf6"/><path d="M11 12h.1M16 12h.1M21 12h.1" stroke-width="3.4"/>',
    tree: '<path d="M16 17v11" stroke="#8c5a44" stroke-width="4"/><circle cx="16" cy="11" r="8.6" fill="#7dbb5a"/><circle cx="12.5" cy="11" r="2.2" fill="#e8453c" stroke="none"/><circle cx="19.5" cy="13.5" r="2.2" fill="#e8453c" stroke="none"/><path d="M3 9v6M29 9v6"/>',
    pick: '<path d="M6 15h20l-3 12H9z" fill="#d99a55"/><path d="M9 15c0-13 14-13 14 0" fill="none"/>',
    exit: '<path d="M4 28V11a8 8 0 0 1 16 0v17z" fill="#fff9df"/><path d="M4 11Q5 4 13 3v23l-9 3z" fill="#c98a55"/><circle cx="10" cy="17" r="1.2" fill="#fff3c5" stroke="none"/><path d="M17 16h13m-6-6 6 6-6 6" stroke-width="5" stroke="#ffda76"/><path d="M17 16h13m-6-6 6 6-6 6" stroke-width="2.8"/>',
    door: '<path d="M7 28V12c0-11 18-11 18 0v16z" fill="#c98a55"/><circle cx="20.5" cy="18" r="1.6" fill="#ffcf4a" stroke="none"/><path d="M4 28h24"/>',
    board: '<path d="M9 18v10M23 18v10"/><rect x="4" y="5" width="24" height="15" rx="2.5" fill="#d99a55"/><path d="M8.500 9h6v7h-6zM18 9h6v5h-6z" fill="#fffdf6" stroke-width="1.6"/>',
    build: '<path d="M8 27L18 14" stroke="#8c5a44" stroke-width="4.400"/><path d="M12 8l5-4 10 8-3 5-4-3-3 3-6-5z" fill="#cfd9de"/>',
    sit: '<path d="M7 20v8M25 20v8"/><path d="M4 7h24v5H4zM4 17h24v4H4z" fill="#d99a55"/>',
    stand: '<circle cx="16" cy="7" r="4" fill="#fffdf6"/><path d="M16 12v9M16 21l-5 7M16 21l5 7M9 12l7 3 7-3" fill="none"/>',
    axe: '<path d="M9 28L21 6" stroke="#8c5a44" stroke-width="4"/><path d="M17 4c5-2 10 1 11 7-4-1-7 0-9 2l-5-4z" fill="#cfd9de"/>',
    rod: '<path d="M4 28L24 4" stroke="#8c5a44" stroke-width="3.400"/><path d="M24 4v15" stroke-width="1.6"/><circle cx="24" cy="21.500" r="3" fill="#e8566f"/>',
    hook: '<path d="M18 3v15a6 6 0 0 1-12 0v-3l4 3" stroke-width="3.2"/><circle cx="18" cy="5" r="2.400" fill="#fffdf6"/><path d="M24 9l3-3M25 15h4M24 21l3 3"/>',
    star: '<path d="M16 3l3.800 8.500 9.200 1-7 6 2 9.200-8-4.700-8 4.700 2-9.200-7-6 9.200-1z" fill="#fffdf6"/>',
  };
  /* fishing: the same big button all the way through, and a finger anywhere counts too */
  const CAST = { word: 'Cast', pic: 'rod', fn: () => Fish.cast() },
    LINE = {
      wind: ['Cast', 'rod'],
      fly: ['Cast', 'rod'],
      wait: ['Wait', 'rod'],
      nibble: ['Wait', 'rod'],
      bite: ['Now!', 'hook'],
      tug: ['Hold', 'hook'],
      land: ['Up!', 'hook'],
    },
    REEL = { word: '', pic: '', fn() {} };
  let pressT = -9,
    castT = -9;
  function goFish(s) {
    if (!canFish()) return;
    if (lending() && !castsLeft()) return toast('Finlo lends you his rod again tomorrow', 'icon:t-rod', 1);
    careOff(); // nobody's card stays open over the water
    const y = Town.you;
    y.x = s.x;
    y.z = s.z;
    y.vx = y.vz = 0;
    y.mv = 0;
    y.R.g.rotation.y = y.ry = s.ry;
    dest = null;
    joy = null; // the thumb that steered you here does not pack the rod away again
    castT = T;
    hint();
    Fish.begin(s);
  }
  const fishPress = () => {
    if (!Fish.on || !Fish.press()) return false;
    pressT = T;
    return true;
  };
  // A tap on the water is meant for the line, never for a walk along the shore: it casts, or it was too early.
  const tooSoon = () => ['wait', 'nibble'].includes(Fish.state) && toast('Wait until it goes under!', 'icon:t-rod', 1);
  function waterTap(px, py) {
    const s = Fish.at,
      [x, y] = World.project(s.X, s.Y, s.Z),
      m = Math.abs(y - World.project(s.X, s.Y + 1, s.Z)[1]); // pixels to a metre there
    if (Math.hypot(px - x, py - y) > 3.2 * m) return false;
    Fish.state === 'ready' || Fish.state === 'show' ? Fish.cast() : tooSoon();
    return true;
  }
  function fishNear() {
    if (Fish.state === 'ready' || Fish.state === 'show') return CAST;
    [REEL.word, REEL.pic] = LINE[Fish.state];
    if (Fish.state === 'tug' && Fish.wild) REEL.word = 'Let go';
    return REEL;
  }
  let fishWas = '';
  function fishBar() {
    const s = Fish.on ? Fish.state : '',
      e = $('tug');
    if (s !== fishWas) {
      if (s==='ready' && !S.hints.rodClock && S.finlo>2) { S.hints.rodClock=1; toast('Time pauses while you fish. Walk away to carry on.', 'icon:t-rod'); }
      fishWas = s;
      if (s !== 'show') $('catch').hidden = true;
      $('act').classList.toggle('now', s === 'bite' || s === 'tug');
      $('act').classList.toggle('calm', s === 'wait' || s === 'nibble' || s === 'wind' || s === 'fly' || s === 'land');
      e.hidden = s !== 'tug';
      if (s === 'tug') e.lastChild.replaceChildren(icon('fish', Fish.what.id, 52));
    }
    if (s !== 'tug') return;
    e.style.setProperty('--v', Fish.bar.toFixed(3));
    e.classList.toggle('wild', Fish.wild);
    e.classList.toggle('held', Fish.held);
  }
  let catchUntil=0;
  const CATCH = { word: 'Catch!', pic: 'pick', fn() {} };
  const STAND = { word: 'Stand up', pic: 'stand', fn: () => stand() };
  function sitOn(b) {
    const y = Town.you;
    bench = b;
    careOff();
    hint();
    y.x = b.at[0];
    y.z = b.at[1];
    y.path = [];
    y.ry = b.ry;
    y.mv = 0;
    y.sit = 1;
    Sound.play('oom');
    Rest.start(b, {
      you: y,
      pals: Town.pals,
      get night() {
        return World.night || 0;
      },
      season: S.paintSeason ?? S.season,
      // you sat together: worth a little, once a day each
      together(f) {
        if (S.bond.sat?.[f.r.id] !== S.total) {
          (S.bond.sat ||= {})[f.r.id] = S.total;
          S.pts[f.r.id] = (S.pts[f.r.id] || 0) + 3;
          S.hearts += 3;
          addXp(XP.heart);
          const [px, py] = World.project(f.x, f.y + 1.7, f.z);
          float(px, py, '♥ 3', '#ff9fb0', 26);
        }
        Sound.play('heart');
      },
      // two things they say, never the same two as last time
      words(f) {
        const L = TALK[f.r.id].bench,
          i = ((S.bond.said ||= {})[f.r.id] = ((S.bond.said[f.r.id] ?? -1) + 1) % 2);
        return [L[i * 2], L[i * 2 + 1]];
      },
      say(f, s) {
        readLine(f, s);
      },
    });
    nav();
  }
  // shut in behind a fence or a wall? Then you step out to the closest place from where your feet can reach the cafe. True: you were.
  function freeYou() {
    const y = Town.you;
    if (Room.here(y.x) || inside(y.x)) return false;
    const end = Walk.path(1.4, 2.4, y.x, y.z).pop();
    if (!end || Math.hypot(end[0] - y.x, end[1] - y.z) < 0.9) return false;
    [y.x, y.z] = World.collide(...end);
    y.y = World.y(y.x, y.z);
    return true;
  }
  function stand() {
    const y = Town.you,
      b = bench;
    bench = null;
    Rest.stop();
    y.sit = 0;
    y.act = null;
    // down in front of it
    if (b) [y.x, y.z] = World.collide(b.mid[0] + Math.sin(b.ry) * 1.15, b.mid[1] + Math.cos(b.ry) * 1.15);
    if (b) freeYou();
    nav();
  }
  // a coin for the fountain
  const WISHAT = { x: Wish.AT[0], z: Wish.AT[1] };
  function wish(confirmed) {
    if (!canWalk()) return;
    if (Wish.busy) return toast('One wish at a time!', 'icon:coin');
    const y = Town.you,
      n = Math.max(3, Math.round(avg() * 0.5));
    if (S.coins < n) return toast('A wish costs '+exact(n)+' Cove Coins.', 'icon:coin');
    if (confirmed !== true) return ask('Make a wish?', 'Toss '+exact(n)+' Cove Coins into the fountain. Sometimes the water sends a surprise back.', 'Make a wish', ()=>wish(true), 'Keep my coins');
    dest = null;
    y.ry = Math.atan2(Wish.AT[0] - y.x, Wish.AT[1] - y.z);
    S.coins -= n;
    hud();
    view.close = T + 3;
    const dx = y.x - WISHAT.x, dz = y.z - WISHAT.z;
    view.toss = { at: T, x: y.x, z: y.z, side: Math.atan2(-dz, Math.abs(dx)) * (dx < 0 ? -.63 : .63) };
    Wish.toss({
      you: y,
      pals: Town.pals,
      morning: phase === 'morning',
      lucky: S.boon === S.total,
      coins(x, yy, z, k) {
        const m = Math.max(2, Math.round(avg() * k)),
          [px, py] = World.project(x, yy + 0.5, z);
        earn(m);
        float(px, py, '+' + num(m), '#ffe27a', 20);
        Sound.play('coin');
      },
      parcel(k) {
        parcelFor('icon:coin', 'From the wishing well', k);
        const [px, py] = World.project(y.x, y.y + 2.2, y.z);
        burst(px, py, '#ffd24d', 26);
        emote(y, 'icon:parcel', 2);
        Sound.play('buy');
        later(0.6, () => toast(`${k} parcels fell down!`, 'icon:parcel'));
        save();
        nav();
      },
      thanks(k) {
        for (let i = 0; i < k; i++) addXp(XP.heart);
        S.hearts += k;
      },
      finds() {
        const kinds = ['fruit', 'ground', 'shell'],
          [px, py] = World.project(y.x, y.y + 2, y.z);
        kinds.forEach((k, i) =>
          later(i * 0.5, () => {
            const m = 3 + Math.round(coveLevel() / 5);
            gain(k, m);
            float(px + (i - 1) * 50, py, `+${m} ${ITEMS[k].names[S.season]}`, '#fff', 20);
            Sound.play('find');
          }),
        );
      },
      luck() {
        S.boon = S.total;
        save();
      },
      banner: (s, i) => (toast(s, i), save()),
    });
    if (!S.hints.wish) S.hints.wish = 1;
    save();
  }
  // whoever the mouse points at, or you are walking to: a bright ring at the feet and the name above
  let lit = null;
  function showLit() {
    const o = !canWalk() ? null : dest?.o || (cared && !cared.r ? cared : lit),
      e = $('tag');
    const id = o && !o.R?.b ? o.id : null,
      name = o && (o.v ? o.v[0] : o.k ? o.k.name : o.r ? o.r.name : PETS.find((p) => p.id === id)?.name);
    if (!o || o === cared || (o.g || o.R?.g)?.visible === false) return Walk.ring('lit', 0, 0, 1, 0), void (e.hidden = true);
    const man = !!o.R?.b,
      k = man ? 0.85 : 0.62;
    Walk.ring('lit', o.x, o.z, k * (calm ? 1 : 1 + 0.05 * Math.sin(T * 6)), 1, '#ffffff');
    const [x, y, f] = World.project(o.x, o.y + (man ? (o.R.tall || 1.7) + 0.35 : o.m.tall * (o.big || 1) + 0.22), o.z);
    e.hidden = !name || !f || o === cared || Bubbles.over(o);
    if (e.hidden) return;
    if (e.textContent !== name) e.textContent = name;
    e.style.transform = `translate(${x | 0}px, ${y | 0}px) translate(-50%, -100%)`;
  }
  // The one big button, and the ring on the ground that shows what it will act on.
  let nearT = 0,
    nearX = 0,
    nearZ = 0,
    glow = 0,
    shown = '';
  const glowAt = { x: 0, z: 0, r: 1 };
  function showNear(y) {
    const act = $('act');
    if (canWalk()) Walk.warm(30); // only after the town changed: the first time is done behind the title
    if (Care.game.on) near = CATCH;
    else if(T<catchUntil) near=null;
    else if (!canWalk()) near = null;
    else if (bench) near = STAND;
    else if (Fish.on) near = fishNear();
    else if (!near || near === STAND || near === CAST || near === REEL || T - nearT > 0.09 || Math.abs(nearX - y.x) + Math.abs(nearZ - y.z) > 0.6) {
      nearT = T;
      nearX = y.x;
      nearZ = y.z;
      near = Town.nearest();
    }
    if (act.hidden === !!near) fixedT = 0; // the labels step aside for it at once
    act.hidden = !near;
    fishBar();
    for (const id of ['main', 'cafeBtn', 'nav']) $(id).classList.toggle('dim', !!joy?.on); // out of the way of a steering thumb
    if (near) {
      const pic = near.word === 'Go out' ? 'exit' : near.pic || (/fish|cast/i.test(near.word) ? 'rod' : /chop|cut|wood/i.test(near.word) ? 'axe' : /talk/i.test(near.word) ? 'talk' : 'star'),
        k = pic + near.word;
      if (k !== shown) {
        shown = k;
        act.innerHTML = `<svg width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="#1f4657" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HANDS[pic] || HANDS.star}</svg><span>${esc(near.word)}</span>`;
      }
    } else shown = '';
    const at = near?.at;
    glow += ((at ? 1 : 0) - glow) * 0.2;
    if (at) {
      glowAt.x = at.x;
      glowAt.z = at.z;
      glowAt.r = near.ring || 0.8;
    }
    Walk.ring('near', glowAt.x, glowAt.z, glowAt.r * (calm ? 1 : 1 + 0.06 * Math.sin(T * 4)), glow * 0.95, '#ffe27a');
    // where a tap is taking you: drops in, then waits
    if (dest) goal.a = Math.min(1, goal.a + 0.2);
    else goal.a *= 0.8;
    if (goal.a > 0.01 || goal.on) {
      goal.on = goal.a > 0.01;
      const s = calm ? 1 : 1 + 0.9 * Math.exp(-(T - goal.t) * 9);
      Walk.ring('goal', goal.x, goal.z, goal.r * s, goal.on ? goal.a : 0, '#ffffff');
    }
  }
  const goal = { x: 0, z: 0, r: 0.45, a: 0, t: 0, on: false };

  // Walk to a place, round houses, water and fences, then do fn. o: something that may move, such as a person.
  const walker = b => b.L && !b.mine && !b.sit && !b.L.stop?.wade;
  const routePast = (y, x, z, o) => Walk.path(y.x, y.z, x, z,
    !inside(y.x) && !Bond.on ? Town.pals.filter(b => b !== o && walker(b)) : null);
  function reach(x, z, r, fn, o, look) {
    const y = Town.you;
    if (Fish.on) {
      if (!Fish.free) return;
      Fish.leave();
    }
    if (bench) stand();
    if (Math.hypot(x - y.x, z - y.z) < r + 0.3) {
      dest = null;
      y.ry = look ? Math.atan2(look[0] - y.x, look[1] - y.z) : Math.atan2(x - y.x, z - y.z);
      if (fn) view.close = T + 1.4;
      return fn?.();
    }
    const pts = routePast(y, x, z, o),
      end = pts[pts.length - 1];
    if (!end) return;
    // a tap far away that leads almost nowhere: perhaps you are shut in
    if (Math.hypot(end[0] - x, end[1] - z) > 3 && Math.hypot(end[0] - y.x, end[1] - y.z) < 6 && T > (freeYou.at || 0) + 2) {
      freeYou.at = T;
      if (freeYou()) return reach(x, z, r, fn, o, look);
    }
    dest = { x, z, r, o, look, pts, i: 0, stuck: 0, again: 0, t: T };
    if (o) o.wait = Math.max(o.wait || 0, 6); // whoever you tapped waits for you
    y.on = Math.max(y.on || 0, 0.85); // a tap means go: no slow start
    onArrive = fn;
    [goal.x, goal.z] = fn && !look ? [x, z] : end;
    goal.r = fn ? 0.75 : 0.55;
    goal.t = T;
    goal.a = 0;
  }
  function replan(y) {
    if (dest.o) {
      dest.x = goal.x = dest.o.x;
      dest.z = goal.z = dest.o.z;
    }
    dest.pts = routePast(y, dest.x, dest.z, dest.o);
    dest.i = dest.stuck = 0;
    dest.best = null;
    return ++dest.again < 6 && dest.pts.length > 0;
  }
  function arrive(y) {
    const d = dest,
      f = onArrive,
      x = d.o ? d.o.x : d.x,
      z = d.o ? d.o.z : d.z;
    dest = onArrive = null;
    if (f && Math.hypot(x - y.x, z - y.z) < d.r + (d.o ? 3.4 : 2)) {
      y.ry = d.look ? Math.atan2(d.look[0] - y.x, d.look[1] - y.z) : Math.atan2(x - y.x, z - y.z);
      view.close = T + 1.4;
      buzz(8);
      f();
    }
  }
  // cold, late, or something fresh from the oven: it shows (moods.js)
  function mood(y, dt) {
    const out = !inside(y.x) && !(Room.here(y.x) && !Room.outside(y.z)),
      cook = phase === 'open',
      p = cook && !out ? pans.find((p) => p && D[p.dish].kind === 'baked' && panState(p) === 'gold') : null;
    Moods.tick(y, dt, {
      cold: !out ? 0 : sky === 2 ? 1 : S.season === 1 ? 0.5 : 0,
      late: !cook && (phase === 'evening' || isNight()),
      smell: p ? Room.toRing(p.i) : null,
      free: (cook || (walk && !bench && ['morning', 'evening'].includes(phase))) && y.R.g.visible && !y.sit && !held.length && !armful(y) && !y.sweep && !Fish.on && !Bond.on && !Doors.busy && !Night.on && !sheetOn && !talkOn && !busy() && $('card').hidden,
    });
  }
  function halt(y) {
    y.vx = y.vz = y.on = y.run = 0;
    if (phase !== 'open') y.mv = 0;
  }
  function move(dt) {
    const y = Town.you;
    if (!y) return;
    if (sidestep) {
      if (sheetOn && page === 'shelf' && Shops.here(y.x)) return stepAside(dt);
      sidestep = null;
    }
    if (!canWalk()) return halt(y);
    if (Fish.on) {
      // a real push of the stick, or a key, packs the rod away; in the middle of a tug it does not
      const go = joy?.on ? joy.push > 0.35 : ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].some((k) => keys[k]);
      if (!go || !Fish.free || T - castT < 0.6) return halt(y);
      Fish.leave();
    }
    let dx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0),
      dz = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0),
      push = 1,
      left = 9;
    if (joy?.on && joy.mouse) {
      // held mouse button: walk towards the pointer
      const [ax, ay] = World.project(y.x, y.y + 0.8, y.z);
      joy.px = joy.mx - ax;
      joy.py = joy.my - ay;
      joy.push = clamp((Math.hypot(joy.px, joy.py) - 16) / 70, 0, 1);
    }
    if (joy?.on) {
      dx = joy.px;
      dz = joy.py;
      push = joy.push;
    }
    let L = Math.hypot(dx, dz);
    if (L > 0.01 && push > 0) {
      dest = onArrive = null;
      if (bench) stand();
    } else if (dest) {
      const X = dest.o ? dest.o.x : dest.x,
        Z = dest.o ? dest.o.z : dest.z,
        gap = Math.hypot(X - y.x, Z - y.z);
      if (gap < dest.r + 0.1) arrive(y);
      else {
        let p = dest.pts[dest.i];
        while (p && Math.hypot(p[0] - y.x, p[1] - y.z) < 0.05) p = dest.pts[++dest.i];
        if (!p) {
          if (dest.o && gap > dest.r + 0.6 && Math.hypot(dest.o.x - dest.x, dest.o.z - dest.z) > 0.4 && replan(y)) p = dest.pts[0];
          else arrive(y);
        }
        if (p && dest) {
          dx = p[0] - y.x;
          dz = p[1] - y.z;
          L = left = Math.hypot(dx, dz);
          for (let i = dest.i + 1; i < dest.pts.length; i++)
            left += Math.hypot(dest.pts[i][0] - dest.pts[i - 1][0], dest.pts[i][1] - dest.pts[i - 1][1]);
        }
      }
    }
    if (bench) return halt(y);
    if (!dest && !(L > 0.01 && push > 0)) L = 0;
    // a second of steady walking turns into a run by itself
    y.on = L && push > 0.7 ? (y.on || 0) + dt : 0;
    y.run = clamp((y.run || 0) + (y.on > 1 && left > 2.5 ? dt * 2.2 : -dt * 4), 0, 1);
    const sp = L ? (phase === 'open' ? SERVICE_PACE : 1) * (4.5 + 2.7 * y.run) * (0.3 + 0.7 * push) * Math.min(1, 0.35 + left * 0.8) : 0,
      k = 1 - Math.exp(-(L ? 11 : 16) * dt),
      ox = y.x,
      oz = y.z;
    if (dest) {
      // a path is walked exactly along its lines, so only the speed eases
      const v = Math.hypot(y.vx || 0, y.vz || 0),
        w = v + (sp - v) * k;
      y.vx = (dx / L) * w;
      y.vz = (dz / L) * w;
      if (w * dt > L) {
        y.vx = dx / dt;
        y.vz = dz / dt;
      }
    } else {
      y.vx = (y.vx || 0) + ((L ? (dx / L) * sp : 0) - (y.vx || 0)) * k;
      y.vz = (y.vz || 0) + ((L ? (dz / L) * sp : 0) - (y.vz || 0)) * k;
    }
    const v = Math.hypot(y.vx, y.vz);
    if (v < 0.12) {
      y.vx = y.vz = 0;
      y.mv = 0;
      return;
    }
    [y.x, y.z] = World.collide(ox + y.vx * dt, oz + y.vz * dt);
    // Follow the tangent in the direction of travel. In atan2(x, z) the
    // positive tangent is (z, -x). Turning against it pinned walkers together.
    let sliding = false;
    if (!inside(ox) && !Bond.on) for (const b of Town.pals) {
      if (!walker(b) || Math.abs(y.x - b.x) > 1 || Math.abs(y.z - b.z) > 1) continue;
      const x = y.x - b.x, z = y.z - b.z, d = Math.hypot(x, z);
      const radius = Math.min(0.96, Math.hypot(ox - b.x, oz - b.z));
      if (d >= radius || d < 0.001) continue;
      const rx = ox - b.x, rz = oz - b.z,
        tangent = (rz * y.vx - rx * y.vz) / radius,
        speed = Math.max(Math.abs(tangent), v * (dest ? .79 : .48)),
        turn = Math.sign(tangent || 1) * Math.min(speed * dt / radius, .42),
        a = Math.atan2(rx, rz) + turn;
      sliding = true;
      [y.x, y.z] = World.collide(b.x + Math.sin(a) * radius, b.z + Math.cos(a) * radius);
    }
    const went = Math.hypot(y.x - ox, y.z - oz);
    if (dest) {
      // Count progress towards the waypoint. Shuffling in place against two
      // neighbours must not leave a tap active forever.
      if (dest.lastStep !== dest.i || dest.best == null || L < dest.best - .04) {
        dest.lastStep = dest.i;
        dest.best = L;
        dest.stuck = 0;
      } else dest.stuck += dt;
      if (dest.stuck > 0.4 && !replan(y)) arrive(y);
    } else if (went < v * dt * 0.6 && dt > 0) {
      // sliding along a wall: keep only the speed we really had, so the camera does not strain ahead
      const q = went / (v * dt);
      y.vx *= 0.4 + 0.6 * q;
      y.vz *= 0.4 + 0.6 * q;
    }
    y.mv = 1;
    Outdoors.go(y);
    y.ry = sliding && went > .005 ? Math.atan2(y.x - ox, y.z - oz) : Math.atan2(L ? dx : y.vx, L ? dz : y.vz);
    y.dust = (y.dust || 0) + dt;
    if (y.dust > 0.29 - 0.08 * y.run) {
      y.dust = 0;
      Sound.foot(y.x, y.z, y.run > 0.5);
      if (World.wet(y.x, y.z)) Life.splash(y.x, y.y, y.z, 0.7);
    }
    // things lying on the ground come along by themselves
    for (const l of Town.loot)
      if (l.on && l.r === 1 && Math.abs(l.x - y.x) < 1.1 && Math.abs(l.z - y.z) < 1.1) {
        if (!y.act) Outdoors.pick(y, l.kind, 1); // a quick dip without stopping
        Gather.take(l);
      }
    y.far = (y.far || 0) + went;
    if (!dest && L) walkIn(y, dx, dz, dt);
  }
  // What is under the finger. Exactly what is seen counts: a house hides what stands behind it, and bare ground is never
  // mistaken for the shop next to it. Small things get a wider reach than they look, the closest to the finger wins.
  function under(px, py) {
    const pr = World.R.getPixelRatio(),
      cut = U.uCut.value,
      seeThrough = cut.z > 2 && Math.hypot(px * pr - cut.x, World.h * pr - py * pr - cut.y) < cut.z * 0.8 ? cut.w : 0,
      ground = World.pick(px, py),
      house = World.hitHouse(px, py, seeThrough);

    // best: the tap is right on it. close: a little beside it, which counts only when there is nothing but ground there
    let best = null,
      bd = 1,
      close = null,
      cd = 1;
    const see = (x, z, h, m, go, least = 30) => {
      const y = World.y(x, z),
        [ax, ay, f] = World.project(x, y + h, z);
      if (!f) return; // a steep overhead camera can be just above a pet or friend
      const distance = World.away(x, y + h, z);
      if (distance < 2) return; // nearer than the beginning of the ground ray
      const off = Math.hypot(ax - px, ay - py),
        size = clamp(m * Math.abs(ay - World.project(x, y + h + 1, z)[1]), 12, 80),
        d = off / size,
        c = off / Math.max(size, least);
      if (Math.min(d, c) >= 1 || distance > Math.min(house ? house.t : 1e9, treeT) + 0.9) return;
      if (d < bd) {
        bd = d;
        best = go;
      }
      if (c < cd) {
        cd = c;
        close = go;
      }
    };
    // the nearest fruit tree there, trunk or crown; what stands behind it is out of sight
    let tree = null,
      treeT = 1e9;
    if (Guide.on==='pick'){const l=lie(),pt=l&&around(l,.2);if(pt&&Math.hypot(pt[0]-px,pt[1]-py)<34)return {x:l.x,z:l.z,r:.4,fn:()=>Town.use(l)}}
    for (const l of Town.loot) {
      if (!l.on || l.what !== 'tree' || !l.t || l.z > World.cam.position.z - 5) continue;
      const g = World.y(l.x, l.z),
        k = l.t.s,
        d = World.away(l.x, g + 2.7 * k, l.z);
      if (d > treeT || d < seeThrough || d > (house ? house.t : 1e9) + 1.5) continue;
      const [ax, ay] = World.project(l.x, g + 2.7 * k, l.z),
        [bx, by] = World.project(l.x, g, l.z),
        m = Math.abs(by - ay) / (2.7 * k); // pixels to a metre there
      if (Math.hypot(ax - px, ay - py) < 1.25 * k * m || (Math.abs(bx - px) < Math.max(12, 0.35 * m) && py > ay && py < by + 6)) {
        tree = l;
        treeT = d;
      }
    }
    for (const g of Life.state.A?.gulls||[]) if(g.f<0)see(g.x,g.z,.25,.42,{x:g.x,z:g.z,r:3.6,look:[g.x,g.z],fn:()=>{if(g.f<0){Sound.voice?.('gull','eek');g.is='call';g.u=0}}},23);
    for (const b of Noses.all) see(b.x, b.z, 0.7, 0.7, { x: b.x, z: b.z, r: 1.6, wave: true, o: b, fn: () => (Town.hello(b), Noses.seen(b)) }, 32);
    for (const b of Town.pals) see(b.x, b.z, 0.85, 0.85, { x: b.x, z: b.z, r: 1.7, wave: greets(b), o: b, fn: () => (greets(b) ? Town.hello(b) : Town.talk(b)) }, 34);
    for (const b of Pets.all) if (b.g.visible) see(b.x, b.z, 0.4, 0.5, { x: b.x, z: b.z, r: 1.1, o: b, look: [b.x, b.z], fn: () => stroke(b) }, 30);
    for (const l of Town.loot)
      if (l.on && l.what !== 'tree') see(l.x, l.z, 0.3, 0.65, { x: l.x, z: l.z, r: l.r > 1 ? l.r : 0.4, fn: () => Town.use(l) });
    for (const s of canFish() ? Fish.spots : []) if (!s.own || S.own[s.own]) see(s.x, s.z, 0.3, 0.8, { x: s.x, z: s.z, r: 0.6, fn: () => goFish(s) });
    if (onCoast() && !Bond.on && !homing) {
      const {note,pier,moor}=Tides;
      if (Tides.waiting(S)) see(note.x,note.z,.41,.63,{ ...note, r:.55,fn:readBottle });
      if (Tides.known(S)) see(...moor,.44-World.y(...moor),1.03,{ ...pier,r:.61,look:moor,fn:setSail });
    }
    if(!best && Math.abs(Town.you.x)<22)for(const [x,offset] of [[1.7,.8],[-4.6,3.6]]){
      const z=World.shoreAt(x,offset);
      see(x,z,.1,x>0?.85:.4,{x,z,r:1.35,look:[x,z],fn:()=>{
        if(x>0){Life.splash(x,World.y(x,z)+.12,z,1.2);Sound.play('splash')}
        else {gesture(Town.you,'wave');emote(Town.you,'star',1.5);Sound.play('plop')}
      }},20);
    }
    if (Gran.at) see(Gran.at[0], Gran.at[1], 0.35, 0.9, { x: Gran.at[0], z: Gran.at[1], r: 0.7, fn: granTin });
    // Project from sea level, not the seabed. On a tall phone that used to put
    // the hit area below his smile. Follow the eyes as he lifts out of the bay.
    const lift = World.oom.p, meet = { ...shoreStep, r: .5, look: [-6.3, -28], fn: hiOom };
    see(-7, -28.6, .62 + lift * 1.52 - World.y(-7, -28.6), 2.45 + lift, meet);
    if (lift > .4) {
      const z = -28.6 + smooth(.46, 1.25, lift) * 5.2;
      for (const x of [-7.75, -5.55]) see(x, z, lift * 6.4 - 3 - World.y(x, z), 2.5, meet);
    }
    if(plazaSnow)see(...snowSpot,plazaSnow.level>=2?.78:.35,.85,{x:snowSpot[0]-1.15,z:snowSpot[1]+.95,r:.28,look:snowSpot,fn:buildSnow},36);
    if (Dig.at) see(Dig.at[0], Dig.at[1], 0.35, 0.8, { x: Dig.at[0], z: Dig.at[1], r: 0.7, fn: dig });
    if (Detect.at) see(Detect.at[0], Detect.at[1], 0.3, 0.9, { x: Detect.at[0], z: Detect.at[1], r: 0.8, fn: metalDig });
    for (const p of scopes()) see(p.x, p.z, 1, 0.8, { x: p.x, z: p.z, r: 1.1, fn: Stargaze });
    for (const b of Rest.LIST) see(b.mid[0], b.mid[1], 0.45, 0.85, { x: b.mid[0], z: b.mid[1], r: 1.2, fn: () => sitOn(b) });
    for (const p of PROJECTS)
      if ((S.town[p.id] || 0) < 3 && open(p)) {
        const [x, z] = Projects.SITES[p.id].sign;
        see(x, z, 1.35, 0.6, { x, z: z + 0.5, r: 0.9, fn: () => sheet('site', p.id) });
      }
    if (gigOn()) {
      const [x, z] = Projects.SITES.stage.mid;
      see(x, z, 1.3, 2.4, { x, z: z + 2.4, r: 1.2, look: [x, z], fn: gig });
    }
    see(Wish.AT[0], Wish.AT[1], 1.1, 1.5, { x: Wish.AT[0], z: Wish.AT[1], r: 2.15, look: Wish.AT, fn: wish }, 30);
    if (best) return best;
    if (tree) return { x: tree.x, z: tree.z, r: tree.r, fn: () => Town.use(tree) };
    if (close && (!house || house.t > ground?.[2])) return close;
    if (house && (!ground || house.t < ground[2] + 0.05)) {
      const s = STOPS.find((s) => s.id === house.id);
      if (s?.page && stopUp(s)) return { x: s.at[0], z: s.at[1], r: 0.4, look: World.PLACES[s.id], fn: () => visit(s) };
      if (house.id === 'cafe' && ground && World.y(ground[0], ground[1]) > 0.9 && Cafe.floor(ground[0], ground[1]) != null && house.y < 1.6) return { x: ground[0], z: ground[1], r: 0.1 };
      if (house.id === 'cafe') return { x: 1.2, z: 2, r: 0.5, look: World.PLACES.cafe, fn: ['morning', 'evening'].includes(phase) ? visitCafe : null };
      if (house.id === 'light') return { x: 28.7, z: -25.4, r: 0.4, look: World.PLACES.light, fn: knock };
      // no shop: walk up to the wall that was tapped
      return { x: house.x, z: house.z, r: 0.1 };
    }
    for(const [x,z,s] of Sea.boats()){
      const [a,b,f]=World.project(x,1.35*s,z);
      if(f&&Math.hypot(a-px,b-py)<Math.max(23,Math.abs(World.project(x,.1,z)[1]-b)*1.15))
        return {wave:true,fn:()=>{
          if(T<(Town.you.nextBell||0))return;
          Town.you.nextBell=T+1.3;
          Sound.play('bell');gesture(Town.you,'wave',1.4);
          Life.puff('note',x,2.4*s,z,0,.65,0,.5*s,1.65,'#ffcf60');
        }};
    }
    if (!ground) return null;
    // far out at sea, on the sleeping islet or a boat: down to the shore on this side, and look out
    if (World.shoreD(ground[0], ground[1]) < -1.5) {
      const y = Town.you,
        L = Math.hypot(ground[0] - y.x, ground[1] - y.z);
      let at = null;
      for (let q = L; q > 0 && !at; q -= 0.5) {
        const x = y.x + ((ground[0] - y.x) / L) * q,
          z = y.z + ((ground[1] - y.z) / L) * q;
        if (World.shoreD(x, z) > 1.2 && World.stands(x, z, 0.02)) at = [x, z];
      }
      at ||= [y.x, y.z]; // no shore between here and there: only a look
      return { x: at[0], z: at[1], r: 0.3, look: [ground[0], ground[1]], fn: () => {} };
    }
    return { x: ground[0], z: ground[1], r: 0.1 };
  }
  // the lighthouse: nobody lets you in, but somebody answers
  let knocks = 0;
  function knock() {
    const o = Town.pals.find((b) => b.r?.id === 'juniper');
    gesture(Town.you, 'pick', 0.7);
    Sound.voice('juniper', 'knock');
    later(1, () => {
      const L = !S.here.juniper
        ? ['Only an echo answers. Nobody lives here yet.', 'Something rustled! Oh. It was a kite string.']
        : o
          ? ['Nobody’s in. Juniper is out with a kite!', 'A note says: gone flying, back for tea.']
          : ['“I’m counting stairs! Come back when it’s light!”', '“Who’s there? I’m in my pyjamas!”'];
      toast(L[knocks++ % L.length], S.here.juniper ? 'folk:juniper' : 'icon:house', 1);
    });
  }
  const atWork = () => phase !== 'evening' && phase !== 'fest';
  const petsNow = () => {
    Pets.set(S.pets, S.pet, S.stay);
    for (const o of Pets.all) Care.dress(o, S.care.on[o.id]);
  };
  // the little tray under a pet: feed, water, play, dress
  let cared = null;
  const love = (id, n, quiet) => {
    const was = hearts5(id);
    S.care.love[id] = (S.care.love[id] || 0) + n;
    if (hearts5(id) > was && !quiet) later(1.2, () => (toast(`${PETS.find((p) => p.id === id).name} loves you more!`, 'pet:' + id), Sound.play('star')));
  };
  const bestFood = () => [...PET_FOOD].reverse().find((f) => S.care.food[f.id] > 0);
  function careBar(o) {
    if (o.r) return palBar(o);
    const e = $('care'),
      f = bestFood(),
      c = S.care,
      p = PETS.find((p) => p.id === o.id);
    const gift = welcomeMeal(o.id), many = Object.keys(S.pets).length > 1,
      full = fedNow() && !gift?.food, fresh = sipNow() && !gift?.sip,
      shared = !fedNow() || (gift && gift.cover === c.full),
      meal = full ? (many ? 'All fed' : 'Full') : gift?.food && !shared ? 'Treat' : f || gift?.food ? (many ? 'Feed all' : 'Feed') : 'Buy food',
      water = fresh ? 'Fresh' : many && !sipNow() ? 'Water all' : 'Water';
    view.careChanged = cared !== o;
    cared = o;
    e.innerHTML = `<div class="who2"><b>${p.name}</b><span aria-label="${hearts5(o.id)} of 5 hearts">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < hearts5(o.id) ? 'on' : ''}">♥</i>`).join('')}</span><button class="closePet" data-c="away" aria-label="Close pet care"><i data-i="icon:close:24"></i></button></div><div class="row"><button data-c="feed" class="${full ? 'ok' : ''}"><i data-i="care:${gift?.food ? 'kib' : f?.id || 'kib'}:52"></i>${meal}<em>${gift?.food ? 'Free' : f ? c.food[f.id] : 0}</em></button><button data-c="sip" class="${fresh ? 'ok' : ''}"><i data-i="care:water:52"></i>${water}</button><button data-c="play"><i data-i="care:${c.toy || 'ball'}:52"></i>${c.toy ? 'Play' : 'Buy a toy'}</button><button data-c="dress"><i data-i="care:pbow:52"></i>${PET_WEAR.some(x => c.wear[x.id]) ? 'Dress' : 'Buy clothes'}</button></div>`;
    icons(e);
    e.hidden = false;
    fixedT = 0;
  }
  function careOff() {
    cared = null;
    fixedT = 0;
    $('care').hidden = true;
  }
  /* ---------- friends: the tray, presents and things to do together ---------- */
  const bondOf = (id) => (S.bond[id] ||= { did: -1, gave: -1, knows: {} }),
    heartsOf = (id) => `<span aria-label="${S.told[id] || 0} of 4 hearts">${[0, 1, 2, 3].map((i) => `<i class="${i < (S.told[id] || 0) ? 'on' : ''}">♥</i>`).join('')}</span>`;
  function palBar(b) {
    const e = $('care'),
      id = b.r.id,
      B = BONDS[id],
      o = bondOf(id),
      w = WAYS_TO[B.way],
      did = o.did === S.total,
      late = B.night && (World.night || 0) < .45,
      post = S.letter?.by === id;
    cared = b;
    e.innerHTML = `<div class="who2"><b>${b.r.name}</b>${heartsOf(id)}</div><div class="row two"><button data-c="way" class="${did ? 'ok' : ''}"><i data-i="${B.item ? 'icon:' + itemPic(B.item, S.season) : w.pic}:52"></i>${did ? B.way === 'song' ? 'Sing again' : 'Done today' : late ? 'Tonight' : post ? 'Carrying' : w.word}${B.item && !did ? `<em>${Math.min(S.bag[B.item] || 0, B.n)}/${B.n}</em>` : ''}</button>${S.here.truffle || S.arms.length ? `<button data-c="gift" class="${o.gave === S.total ? 'ok' : ''}"><i data-i="icon:parcel:52"></i>${o.gave === S.total ? 'Given' : 'Present'}</button>` : ''}</div>`;
    icons(e);
    e.hidden = false;
    fixedT = 0;
  }
  // The story waits on its speaker if you walk away before it starts.
  function tale(r, b, secs, wait) {
    // Item errands take ordinary taps. The journal can still request a story explicitly.
    if (S.errand?.who === r.id && !S.errand.done) return;
    if (!storyDue(r) || b.tale > T || Math.hypot(b.x - Town.you.x, b.z - Town.you.z) > 7) return;
    const chapter = S.told[r.id] || 0, turn = dialogueTurn;
    b.tale = T + secs + 8;
    b.wait = wait;
    later(secs, () => {
      // A new conversation supersedes this invitation, never the chapter itself.
      if (turn !== dialogueTurn) return void (b.tale = 0);
      if (!around1(b) || !storyDue(r) || (S.told[r.id] || 0) !== chapter) return;
      if (b.mine || Math.hypot(b.x - Town.you.x, b.z - Town.you.z) > 7) return void (b.tale = 0); // you went in somewhere, or on with something: next time
      moment(r, b);
    });
  }
  // points for a friend, seen over their head; a full heart brings the next part of their story
  function fonder(r, n, b) {
    Journal.mark(S,r.id,'day',BONDS[r.id].way);
    counts(r, n);
    glad(r, n, b);
  }
  function counts(r, n) {
    S.pts[r.id] = (S.pts[r.id] || 0) + n;
    S.hearts += n;
    addXp(n * XP.heart);
    hudWas = '';
    save();
  }
  function glad(r, n, b) {
    if (b) {
      const [x, y] = World.project(b.x, b.y + 1.9, b.z);
      float(x, y, '♥ ' + n, '#ff9fb0', 26);
      burst(x, y, '#ff8fa3', 6 + n * 2);
      if (n > 1) Greet.play(b, 'love', 'cheer', 1.8);
      // Finishing a delivery earns the points. Let the next visit start the story.
      if (BONDS[r.id].way !== 'letter' || S.bond[r.id]?.did !== S.total) tale(r, b, 3.2, 12);
    }
    Sound.play('heart');
  }
  // you went somewhere else in the middle of it: no harm done, it can be begun again today
  function apart() {
    Bond.stop();
    songKeys(null);
    nav();
  }
  function doWay(b) {
    const r = b.r,
      B = BONDS[r.id],
      o = bondOf(r.id),
      y = Town.you;
    const practice = B.way === 'song' && o.did === S.total;
    if (o.did === S.total && !practice) return readLine(b, rnd(TALK[r.id].again));
    if (B.night && (World.night || 0) < .45) return readLine(b, TALK[r.id].night);
    if (b.host && B.night) {
      // too little room between the shelves: both of you step outside
      const id = Shops.id;
      careOff();
      return doorway(0, id, () =>
        later(0.5, () => {
          const q = Town.pals.find((q) => q.r === r);
          if (q) reach(q.x, q.z, 1.7, () => doWay(q), q);
        }),
      );
    }
    if (B.way === 'letter') {
      if (S.letter) return readLine(b, 'That letter is for '+whoIs(S.letter.to)+'.');
      // for a friend out in town, or a keeper behind their counter, often one of the furthest; with nobody else about, the letter is yours
      const L = Town.pals.filter((q) => (q.r || q.k) && (q.r || q.k).id !== r.id).map((q) => ({ id: (q.r || q.k).id, name: (q.r || q.k).name, x: q.x, z: q.z }));
      for (const k of KEEPERS) if (S.here[k.id] && k.id !== r.id && !L.some((q) => q.id === k.id)) L.push({ id: k.id, name: k.name, x: k.at[0], z: k.at[1] });
      const from = KEEPERS.find((k) => k.id === r.id)?.at || [b.x, b.z],
        off = (q) => Math.hypot(q.x - from[0], q.z - from[1]),
        far = L.sort((p, q) => off(q) - off(p))[(Math.random() * Math.min(4, L.length)) | 0];
      if (!far) {
        o.did = S.total;
        gesture(b, 'cheer', 1.4);
        gesture(y, 'bow', 0.8);
        readLine(b, `This letter is for you, ${S.you || YOU}!`);
        const index = S.total % postNotes.length;
        (S.postNotes ||= {})[index] = 1;
        readLine(null, postNotes[index], 'A note from '+r.name);
        emote(y, 'gift:letter', 2.6);
        fonder(r, 3, b);
        return palBar(b);
      }
      S.letter = { to: far.id, by: r.id };
      gesture(b, 'wave', 1.2);
      gesture(y, 'pick', 0.7);
      readLine(b, TALK[r.id].run.replace('{who}', far.name));
      emote(y, 'gift:letter', 2.6);
      Sound.play('find');
      careOff();
      hudWas = '';
      return save();
    }
    if (B.way === 'stars') return Stargaze();
    if (B.way === 'bring') {
      if ((S.bag[B.item] || 0) < B.n) {
        gesture(b, 'look');
        toast(B.tip, 'icon:' + itemPic(B.item, S.season), 1);
        return emote(b, 'icon:' + itemPic(B.item, S.season), 2.4);
      }
      S.bag[B.item] -= B.n;
      o.did = S.total;
      gesture(y, 'bow', 0.8);
      gesture(b, 'cheer', 1.8);
      readLine(b, THANKS[r.id]);
      fonder(r, 4, b);
      return palBar(b);
    }
    halt(y);
    dest = null;
    const ok = Bond.start(B.way, b, y, {
      go: (b, dt, v) => Town.go(b, dt, v),
      splash: (x, z) => {
        Life.splash(x, World.y(x, z), z, 1.2);
        Life.splash(x + 0.4, World.y(x, z), z + 0.2, 0.9);
        gesture(y, 'cheer', 0.8);
        gesture(b, 'cheer', 1);
        Sound.play('splash');
      },
      people: () => [...Town.pals, ...Pets.all],
      show: songKeys,
      extraTime: Look.easy,
      right: () => (gesture(b, 'cheer', 0.9), Sound.play('star')),
      wrong: () => (emote(b, 'question', 1.2), Sound.play('thud')),
      over(n, b) {
        o.did = S.total;
        gesture(b, B.way === 'sit' ? 'bow' : 'cheer', 1.8);
        if (B.way !== 'sit') gesture(y, 'cheer', 1.4);
        const end = TALK[r.id].over;
        readLine(b, Array.isArray(end) ? end[n > 3 ? 1 : 0] : end);
        b.wait = 5;
        songKeys(null);
        if (!practice) fonder(r, n, b);
        nav();
      },
    });
    if (!ok) return toast('Too little room here', w0(B), 1);
    if (TALK[r.id].start) readLine(b, TALK[r.id].start);
    careOff();
    if (B.way === 'song') songKeys(-2);
    nav();
  }
  const w0 = (B) => WAYS_TO[B.way].pic;
  let lampT = 3;
  /* ---------- the telescopes: one by the star dome, one where Juniper stands ---------- */
  const SCOPES = [(([x, z, a]) => ({ x: x + 2.7 * Math.cos(a) + 2.3 * Math.sin(a), z: z - 2.7 * Math.sin(a) + 2.3 * Math.cos(a) }))(World.PLACES.dome), { x: Life.SCOPE[0], z: Life.SCOPE[1] }];
  const scopes = () => (S.here.olive ? SCOPES : []); // the astronomer brings them
  function Stargaze() {
    if ((World.night || 0) < 0.45) return toast('Come back when it’s dark', 'icon:moon', 1), emote(Town.you, 'question', 1.3);
    if (Stars.on) return;
    dest = null;
    halt(Town.you);
    careOff();
    Sound.play('open');
    const got = (x, y, n) => (earn(n), float(x, y, '+' + num(n), '#ffe27a', 26));
    Stars.begin({
      calm,
      season: S.season,
      found: S.stars,
      first: !Object.keys(S.stars).length,
      wish: S.wish !== S.total,
      find(s) {
        S.stars[s.id] = 1;
        Sound.play('star');
        buzz([14, 30, 20]);
        const n = Math.round(avg() * 15);
        earn(n);
        addXp(XP.heart * 3);
        later(1.4, () => toast(`+${num(n)}`, 'icon:coin'));
        save();
      },
      wished(x, y) {
        S.wish = S.total;
        Sound.play('perfect');
        buzz(30);
        const n = Math.round(avg() * 20);
        got(x, y, n);
        later(1, () => toast(`+${num(n)}`, 'icon:coin'));
        if (!S.gems['t-wish']) later(2.6, () => treasure('t-wish'));
        save();
      },
      close() {
        nav();
        // Olive likes it when somebody comes to look
        const b = Town.pals.find((p) => p.r?.id === 'olive'),
          o = b && bondOf('olive');
        if (b && o.did !== S.total) {
          o.did = S.total;
          b.wait = 5;
          readLine(b, 'I think that star waved at us!');
          fonder(b.r, 4, b);
        }
        later(1, prizes);
      },
    });
    nav();
  }
  $('skyOut').onclick = () => (Sound.play('close'), Stars.end());
  for (const [ev, fn] of [['pointerdown', Stars.down], ['pointermove', Stars.move], ['pointerup', Stars.up], ['pointercancel', Stars.up]]) $('sky').addEventListener(ev, fn);
  // Rory and Marlo. Each key has a word and position as well as its colour.
  function songKeys(i) {
    const e = $('care'), d = Bond.on;
    if (i === null || d?.k !== 'song') {
      if (e.dataset.song) careOff();
      return delete e.dataset.song;
    }
    const names = ['Low', 'Mid', 'High'];
    if (!e.dataset.song) {
      e.dataset.song = 1;
      e.innerHTML = '<div class="who2"><b aria-live="polite"></b><button data-replay>Replay</button></div>' +
        '<div class="row notes">' + names.map((name, j) =>
          '<button data-n="' + j + '" aria-label="' + name + '"><i data-i="icon:emo-note:' + (30 + 5 * j) + '"></i>' + name + '</button>').join('') + '</div>';
      icons(e);
      e.hidden = false;
    }
    const mine = i === -1, lit = i >= 0;
    e.querySelector('b').textContent = (mine ? 'Your turn' : lit ? names[i] : 'Watch') + ' · ' +
      (mine ? d.mine + 1 : lit ? d.i + 1 : 1) + '/' + d.n;
    e.querySelector('[data-replay]').disabled = !mine;
    const keys = e.querySelectorAll('[data-n]');
    for (const key of keys) key.className = '';
    if (lit) {
      void keys[i].offsetWidth;
      keys[i].className = 'lit';
    }
  }
  // a letter reaches the right hands
  function delivered(b) {
    const L = S.letter;
    if (!L || L.to !== (b.r || b.k).id) return false;
    S.letter = null;
    const by = REG[L.by || 'pell'],
      o = bondOf(by.id);
    o.did = S.total;
    gesture(Town.you, 'bow', 0.8);
    gesture(b, 'cheer', 1.6);
    emote(b, 'gift:letter', 2.6);
    readLine(b, TALK[(b.r || b.k).id].letter);
    fonder(by, 5, Town.pals.find((p) => p.r === by));
    toast(`${by.name} is so pleased!`, 'folk:' + by.id);
    if (b.r) S.pts[b.r.id] = (S.pts[b.r.id] || 0) + 1;
    return true;
  }
  // the presents in your arms: one is handed over at once, of more you choose
  function offerGift(b) {
    const L = S.arms,
      id = b.r.id,
      o = bondOf(id);
    if (o.gave === S.total) return toast('One present a day is plenty', 'folk:' + id, 1);
    if (!L.length) return toast(S.here.truffle ? 'Truffle’s gift shop has presents' : 'Nobody sells presents here yet', S.here.truffle ? 'folk:truffle' : 'icon:parcel', 1);
    if (L.length < 2) return give(id, L[0]);
    const e = $('care');
    e.innerHTML = `<div class="who2"><b>Which one?</b></div><div class="row">${L.map((g) => `<button data-g="${g}"><i data-i="gift:${g}:56"></i>${g in o.knows ? tasteOf(o.knows[g]) : 'Give'}</button>`).join('')}</div>`;
    icons(e);
  }
  // You hold it out, they take it, it springs open: only then do you both know.
  function give(who, g) {
    const r = REG[who],
      o = bondOf(who),
      b = Town.host?.r === r ? Town.host : Town.pals.find((p) => p.r === r),
      n = Bond.taste(who, g),
      y = Town.you;
    if (o.gave === S.total || !b || !S.arms.includes(g)) return;
    S.arms.splice(S.arms.indexOf(g), 1);
    o.gave = S.total;
    o.knows[g] = n;
    Journal.mark(S,who,'present',g,n);
    careOff();
    b.wait = 9;
    halt(y);
    b.ry = Math.atan2(y.x - b.x, y.z - b.z);
    y.ry = Math.atan2(b.x - y.x, b.z - y.z);
    b.path = [];
    if (!S.arms.length) gesture(y, 'bow', 0.9); // with more parcels in your arms they stay full
    Sound.play('serve');
    handOver(y, b, 'box-' + PRESENT[g].kind, g, 5.2);
    later(1.7, () => {
      emote(b, ['spark', 'note', 'star', 'heart'][n], 2.2);
      gesture(b, n > 1 ? 'cheer' : 'bow', n > 2 ? 2.4 : 1.6);
      if (n > 1 && !S.arms.length) gesture(y, 'cheer', 1.2);
      readLine(b, n ? TALK[who].gift[n - 1] : TALK[who].meh);
      glad(r, [1, 2, 4, 7][n], b);
      if (n > 2) toast(`${r.name} loves ${PRESENT[g].name.toLowerCase()}!`, 'gift:' + g);
    });
    counts(r, [1, 2, 4, 7][n]); // now and not when it opens: the page may be closed or the day over by then
  }
  // a parcel goes from one pair of hands to another, opens, and shows what was in it
  let passing = null;
  function handOver(from, to, box, inside, secs = 3.4) {
    passing?.g.removeFromParent();
    const g = new THREE.Group(),
      a = Bond.mesh(box),
      c = inside && Bond.mesh(inside);
    g.add(a);
    if (c) g.add(c), (c.visible = false);
    World.scene.add(g);
    passing = { g, a, c, from, to, t: 0, secs, open: 0 };
  }
  function passTick(dt) {
    const p = passing;
    if (!p) return;
    p.t += dt;
    const at = (b) => {
        const d = (b.R.tall || 2) > 3 ? 0.75 : 0.56,
          h = b === Town.you && b.pack?.L.length ? 0.74 + b.pack.L.length * 0.33 : Math.min(1.5, (b.R.tall || 2) * 0.36); // on top of what you carry
        return [b.x + Math.sin(b.ry) * d, b.y + h, b.z + Math.cos(b.ry) * d];
      },
      u = smooth(0.35, 1.15, p.t),
      A = at(p.from),
      B = at(p.to),
      out = 1 - smooth(p.secs - 0.35, p.secs, p.t);
    p.g.position.set(lerp(A[0], B[0], u), lerp(A[1], B[1], u) + Math.sin(u * Math.PI) * 0.16, lerp(A[2], B[2], u));
    p.g.rotation.y = calm ? 0.2 : 0.2 + Math.sin(p.t * 1.6) * 0.35;
    p.g.scale.setScalar(Math.max(0.001, out * smooth(0, 0.2, p.t) * (p.t < 1.5 ? 1.15 + (calm ? 0 : Math.max(0, Math.sin((p.t - 1.15) * 26)) * 0.07 * (p.t > 1.15 ? 1 : 0)) : 1.5)));
    if (p.c && !p.open && p.t > 1.5) {
      p.open = 1;
      p.a.visible = false;
      p.c.visible = true;
      const [x, y] = World.project(B[0], B[1] + 0.2, B[2]);
      burst(x, y, '#ffd24d', 18);
      Sound.play('find');
      buzz([12, 24, 18]);
    }
    if (p.t > p.secs) p.g.removeFromParent(), (passing = null);
  }
  // your arms are full of parcels as you walk about; they are put down for work, for fishing and for a rest
  function armful(y) {
    const on = phase !== 'open' && !Fish.on && !y.sit && !y.act && !y.sweep && y.R.g.visible,
      key = on ? S.arms.join() : '';
    if (y.pack?.key !== key || y.pack.R !== y.R) {
      for (const m of y.pack?.L || []) m.removeFromParent();
      y.pack = {
        key,
        R: y.R,
        L: (key ? S.arms : []).map((g, i) => {
          const m = Bond.mesh('box-' + PRESENT[g].kind);
          m.position.set([0, 0.03, -0.04][i], 0.74 + i * 0.33, 0.52);
          m.rotation.y = [0.1, -0.25, 0.3][i];
          m.scale.setScalar(1.15 - i * 0.08);
          y.R.inner.add(m);
          return m;
        }),
      };
    }
    return key;
  }
  // Friends give things, never coins. A kindness brings a basket of what they have plenty of; a new heart brings something for your cafe, your house or your wardrobe.
  // It is yours at once; wait: seconds until you see it handed over.
  function basketFrom(who) {
    const [kind, n] = Life.BRINGS[who] || ['fruit', 3],
      m = n + 2 + Math.round(coveLevel() * .5);
    gain(kind, m);
    const name = ITEMS[kind]?.two?.[S.season]?.replace(/^two /, '') || matName(kind);
    return { pic: 'icon:' + itemPic(kind, S.season), what: `${m} ${name}` };
  }
  function thanksFrom(who, k = -1, wait = 0) {
    const name = REG[who].name,
      e = $('catch');
    let pic, what;
    if (k >= 0) {
      const can = (x) => typeof x.cost === 'object' && x.cost.coins && (x.lv || 1) <= coveLevel() + 3,
        L = [...DECOR.filter((x) => !S.things[x.id] && !x.of && can(x)).map((x) => ({ x, thing: 1 })), ...HOMEWARE.filter((x) => !S.things[x.id] && can(x)).map((x) => ({ x, thing: 1 })), ...CLOTHES.filter((x) => !S.clothes[x.id] && !x.story && can(x)).map((x) => ({ x }))].sort((p, q) => p.x.cost.coins - q.x.cost.coins),
        o = L[Math.min(L.length - 1, Math.floor(L.length * [0.12, 0.35, 0.6, 0.85][k]) + (who.length % 3))];
      if (o) {
        (o.thing ? S.things : S.clothes)[o.x.id] = 1;
        if (o.thing) Decor.restock(S.things);
        pic = (o.thing ? 'decor:' : 'wear:') + o.x.id;
        what = o.x.name;
      }
    }
    if (!pic) ({ pic, what } = basketFrom(who));
    const show = () => {
      const b = Town.host?.r?.id === who ? Town.host : Town.pals.find((p) => p.r?.id === who);
      if (b) handOver(b, Town.you, 'box-thanks', null, 2);
      later(b ? 1.3 : 0, function tell() {
        if (!stageFree()) return later(0.5, tell);
        e.innerHTML = `<i data-i="${pic}:72"></i><span><b>${what}</b><small>From ${name}, with love</small></span>`;
        icons(e);
        e.className = 'new';
        e.hidden = false;
        Sound.play('level');
        clearTimeout(gemT);
        gemT = setTimeout(() => (e.hidden = true), 5000);
      });
    };
    wait ? later(wait, show) : show();
    save();
    return what;
  }
  // everybody eats together, whoever you feed
  function nibble(id, sharing) {
    const o = cared || Pets.mate;
    if (!o) return;
    gesture(Town.you, 'pick', .8);
    Pets.dine(o, id, Town.you, sharing);
    Sound.play('serve');
  }
  function feed() {
    const o = cared || Pets.mate, gift = welcomeMeal(o?.id), f = bestFood();
    const sharing = !fedNow() || (gift?.food && gift.cover === S.care.full);
    if (gift?.food) {
      gift.food = false;
      if (sharing) S.care.full = today01() + 1;
      nibble('kib', sharing);
    } else {
      if (fedNow()) return emote(o, 'note');
      if (!f) return goShop('cot1.food');
      S.care.food[f.id]--;
      S.care.full = today01() + f.days;
      nibble(f.id, true);
    }
    fond(sharing);
  }
  function water() {
    const o = cared || Pets.mate, gift = welcomeMeal(o?.id), sharing = !sipNow();
    if (gift?.sip) gift.sip = false;
    else if (!sharing) return emote(o, 'note');
    S.care.sip = S.total;
    nibble('water', sharing);
    fond(sharing);
  }
  function fond(sharing) {
    const me = S.pets[cared?.id] ? cared.id : S.pet;
    if (sharing) {
      for (const id in S.pets) love(id, id === me ? 2 : 1, id !== me);
      addXp(XP.heart);
    } else if (me) love(me, 1); // a welcome treat only, never another household reward
    save();
    hudWas = '';
    if (cared) careBar(cared);
  }
  function playWith(o = Pets.mate) {
    const c = S.care;
    if (!c.toy) return goShop('cot1.toys');
    if (!o || Care.game.on) return;
    if (o !== Pets.mate) {
      S.pet = o.id;
      petsNow();
    }
    careOff();
    const y = Town.you,
      at = Care.room(y.x, y.z);
    if (at && Math.hypot(at[0] - y.x, at[1] - y.z) > 0.7) return reach(...at, 0.35, () => throwFor(o));
    throwFor(o);
  }
  function throwFor(o) {
    const c = S.care,
      y = Town.you;
    dest = null;
    if (!Care.start(o, y, c.toy, {
      thrown() {
        gesture(y, 'cheer', 0.5);
        Sound.play('cast');
        if (!S.hints.catch) hint('Tap when the rings meet');
      },
      caught(q, o) {
        if (!S.hints.catch) (S.hints.catch = 1), hint();
        const [x, py] = World.project(o.x, o.y + 1.3, o.z);
        burst(x, py, q > 1 ? '#ffd24d' : '#ffffff', q > 1 ? 22 : 10);
        float(x, py - 20, q > 1 ? 'Perfect!' : 'Got it!', q > 1 ? '#ffe27a' : '#fff', 24);
        Sound.play(q > 1 ? 'perfect' : 'find');
        emote(o, PET_LOVES[o.id] === c.toy ? 'heart' : 'note', 1);
        buzz(12);
      },
      missed: (o, when) => {const [x,y] = World.project(o.x,o.y+1.25,o.z);float(clamp(x,76,World.w-76),y,when,'#fff',19);Sound.play('thud');},
      left: () => {catchUntil=T+1.6;hint();nav()},
      over(r) {
        catchUntil=T+1.6;
        hint();
        const id = r.o.id,
          adored = PET_LOVES[id] === r.toy,
          first = c.did[id] !== S.total;
        c.did[id] = S.total;
        gesture(y, 'cheer', 1.4);
        r.o.glad = 4;
        emote(r.o, 'heart', 2);
        Sound.play('heart');
        if (first) {
          love(id, (1 + (r.hits >> 1)) * (adored ? 2 : 1));
          const n = Math.round(avg() * (r.hits + r.best) * 0.6);
          if (n) earn(n);
          addXp(XP.heart * 2);
          const e = $('catch');
          e.innerHTML = `<i data-i="pet:${id}:72"></i><span><b>${r.hits} of 5</b><small>${adored ? 'Favourite toy!' : r.hits > 3 ? 'What a team' : 'Good fun'}</small></span>${n ? `<em><i data-i="icon:coin:34"></i>+${num(n)}</em>` : ''}`;
          icons(e);
          e.className = 'new';
          e.hidden = false;
          clearTimeout(gemT);
          gemT = setTimeout(() => (e.hidden = true), 5000);
        } else toast(`${r.hits} of 5!`, 'care:' + r.toy);
        save();
        nav();
      },
    }))
      return toast('Too little room here', 'care:' + c.toy, 1);
    nav();
    hint();
  }
  $('care').onclick = (e) => {
    const n = e.target.closest('[data-n]');
    if (n) return Bond.sing(+n.dataset.n);
    if (e.target.closest('[data-replay]')) return Bond.replay();
    const b = e.target.closest('[data-c], [data-g]')?.dataset.c || e.target.closest('[data-g]');
    if (!b) return;
    Sound.start();
    Sound.play('tap');
    if (b === 'away') return careOff();
    if (b === 'way') doWay(cared);
    if (b === 'gift') offerGift(cared);
    if (b === 'back') careBar(cared);
    const g = e.target.closest('[data-g]')?.dataset.g;
    if (g) give(cared.r.id, g);
    if (b === 'feed') feed();
    if (b === 'sip') water();
    if (b === 'play') playWith(cared);
    if (b === 'dress') {
      const b = cared && !cared.r ? cared : Pets.mate;
      if (!b) return;
      if (!PET_WEAR.some(x => S.care.wear[x.id])) return goShop('cot1.hats',b.id);
      petFitting = {id:b.id, back:b};
      sheet('petshop', 'dress');
    }
  };
  // from the goal: over to your pet, where food and water are
  function tend() {
    // The special pauses walking. Keep the choice and step back outside
    // before asking the player to walk up to their pet.
    if (phase === 'morning' && $('card').querySelector('#stroll')) stroll();
    const m = Pets.mate;
    if (!m || !canWalk() || bench || Fish.on) return sheet('pets');
    reach(m.x, m.z, 1.1, () => stroke(m), m, [m.x, m.z]);
  }
  function stroke(b) {
    const y = Town.you;
    y.ry = Math.atan2(b.x - y.x, b.z - y.z);
    gesture(y, 'pick', 0.9);
    Pets.pat(b);
    buzz(12);
    careBar(b);
    if (S.patDay === S.total) return;
    S.patDay = S.total;
    love(b.id, 1);
    S.hearts++;
    addXp(XP.heart);
  }
  function tapAt(px, py) {
    // the second half of a double tap on a button that is gone now (Play in a pet's tray) is no wish to walk
    if (!atOnce && pressed.b && performance.now() - pressed.t < 450 && Math.hypot(px - pressed.x, py - pressed.y) < 30) return;
    if (!Fish.on && Sights.dolphinAt(px, py)) {
      halt(Town.you);
      gesture(Town.you, 'wave', 1.2);
      Sound.play('dolphin');
      return;
    }
    if (Fish.on && (!Fish.free || waterTap(px, py))) return;
    if (Nest.here(Town.you.x)) return tapHome(px, py);
    if (Shops.here(Town.you.x)) return tapShop(px, py);
    const g = under(px, py);
    if (g?.wave) g.fn();
    else if (g) reach(g.x, g.z, g.r, g.fn, g.o, g.look);
  }
  // A finger (or mouse) goes down: a drag becomes the stick, a short touch is a tap.
  function hold(e, src) {
    // A phone sometimes never says that a finger was lifted. The first finger of a new touch proves it was: without this, no tap would count again.
    // And a hand that only rests on the edge of a tablet does not keep the other one from tapping.
    if (joy && !e.isPrimary && (joy.on || e.timeStamp - joy.t < 500)) return;
    joy = { id: e.pointerId, x: e.clientX, y: e.clientY, px: 0, py: 0, push: 0, on: false, src, t: e.timeStamp, mouse: e.pointerType === 'mouse' };
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {}
  }
  // what no bubble may hide, as [left, top, right, bottom] on the screen: the stove, and plates that wait to be carried
  const busyKitchen = () => {
    const box = (from, to, z, top) => {
      const a = World.project(Room.OX + from, top, z),
        b = World.project(Room.OX + to, top, z),
        y = World.project(Room.OX + from, 0.9, z + 0.4)[1];
      return [a[0], Math.min(a[1], b[1]), b[0], y];
    };
    return [box(Room.RING(0)[0] - 0.4, Room.RING(S.bar.findLastIndex(Boolean))[0] + 0.4, Room.BENCH.z, pans.some(Boolean) ? 2.4 : 1.75), ...(ready.length ? [box(Room.PASS(0)[0] - 0.3, Room.PASS(ready.length - 1)[0] + 0.3, Room.COUNTER.z, 1.6)] : []), ...(S.study ? [box(Study.AT[0] - 0.4, Study.AT[0] + 0.4, Study.AT[2], Study.AT[1] + 1.6)] : [])];
  };
  // where the dial of a ring hangs: on the wall over it, clear of whoever cooks
  const dial = (i) => {
    const [x, z] = Room.RING(Math.max(0, i)),
      q = World.project(Room.OX + x, dialUp ? 2.3 : 2.05, z); // two rows need a little more of the wall, or the lower one hides what cooks
    if (dialX[i] !== undefined) q[0] = dialX[i];
    q[1] = Math.max(q[1], dialUp + 27); // on a phone on its side the upper row stays on the screen
    if (i % 2) q[1] -= dialUp;
    return q;
  };
  // A long bench on a small screen: every other dial hangs higher, and those past the edge line up beside each other instead of on one spot.
  const dialX = [];
  let dialUp = 0;
  function lineUp() {
    const count = Math.max(Room.BENCH.n, pans.findLastIndex(Boolean)+1),
      big = Math.min(55, 2 * (World.w-60) / Math.max(1, count-1)), // 11 places fit in two rows at 320px
      a = World.project(Room.OX + Room.RING(0)[0], 2.05, Room.RING(0)[1])[0],
      step = World.project(Room.OX + Room.RING(1)[0], 2.05, Room.RING(1)[1])[0] - a,
      near = big * .5;
    dialUp = step < big || (count-1)*big > World.w-60 ? big : 0;
    dialX.length = 0;
    for (let i = 0; i < pans.length; i++) if (pans[i]) dialX[i] = a + i * step;
    const gap = (i, j) => (dialUp && (i - j) % 2 ? near : big);
    for (const d of [-1, 1]) {
      // from the right edge inwards, then from the left
      const edge = d < 0 ? World.w - 30 : 30;
      let one = -1,
        two = -1; // the last two that got their place
      for (let n = 0; n < pans.length; n++) {
        const i = d < 0 ? pans.length - 1 - n : n;
        if (!pans[i]) continue;
        let x = edge;
        if (one >= 0) x = dialX[one] + d * gap(i, one);
        if (two >= 0) x = d < 0 ? Math.min(x, dialX[two] - gap(i, two)) : Math.max(x, dialX[two] + gap(i, two));
        dialX[i] = d < 0 ? Math.min(dialX[i], x) : Math.max(dialX[i], x);
        two = one;
        one = i;
      }
    }
  }
  function hitRing(i) {
    const p = pans[i];
    if (!p || run.shut) return;
    if (panState(p) === 'raw') return refuse('r' + i);
    // close by, the hand is as quick as the finger
    const y = Town.you,
      [x, z] = Room.toRing(i);
    if (jobs[0]?.k === 'clean' && jobs[0].on) (jobs[0].on = jobs[0].path = 0), (y.act = null); // food does not wait for a wet floor
    if (Math.abs(y.x - x) < 1.25 && Math.abs(y.z - z) < 0.5 && !jobs[0]?.on) {
      y.ry = Math.PI;
      jobs = jobs.filter((j) => !(j.k === 'ring' && j.i === i));
      return atRing(i);
    }
    // before everything else, but in the order you tapped them
    const n = jobs.findIndex((j) => !j.on && j.k !== 'ring');
    todo({ k: 'ring', i }, true, n < 0 ? jobs.length : n);
  }
  const LID = {}, // one job, however often you tap
    BOOK = {},
    openStudy = () => {
      if (!S.study) return sheet('menu');
      if (run.shut) return toast('The café’s closing. Research continues overnight.', 'icon:book', 1);
      if (Study.done(S.study)) return hitStudy();
      if (!readWhy(S.study) && !jobs.some(j => j.k === 'read')) return hitStudy();
      sheet('menu', 'research');
    },
    hitStudy = () => {
      const s = S.study;
      if (!s) return;
      if (Study.done(s)) return todo({ k: 'lid', o: LID });
      const why = readWhy(s);
      if (why) return toast(why, 'icon:book', 1);
      toast(`Ready in ${Study.words(Study.left(s))}`, 'food:' + s.id, 1);
      todo({ k: 'read', o: BOOK });
    };
  const hitBin = () => (S.bin ? todo({ k: 'bin', o: BIN_JOB }) : toast('The bin is empty', 'icon:bin', 1)),
    BIN_JOB = {};
  function hitDirt(d) {
    if (run.shut) return;
    if (binFull() && !jobs.some((j) => j.k === 'bin')) return binStuck();
    const j = jobs[0];
    if (j?.o === d && j.on) {
      scrub(d, 0.26); // every click is a good rub
      Sound.play('scrub');
      buzz(6);
      return;
    }
    todo({ k: 'clean', o: d });
  }
  function hitPass(p, deliver) {
    if (run.shut) return;
    const queued = jobs.find(j => j.k === 'pick' && j.o === p);
    if (queued) {
      if (deliver) queued.deliver = deliver;
      return;
    }
    if (!deliver && !jobs.length && passFull() && held.length >= hands3()) return fullPass();
    if (jobs.filter((j) => j.k === 'pick').length >= hands3()) return refuse('p');
    todo({ k: 'pick', o: p, deliver });
  }
  // Hello from where you stand: you turn, wave and make a happy sound, and they wave back. Nobody walks anywhere.
  function hail(b) {
    const y = Town.you,
      busy = phase === 'open' && (jobs.length || held.length);
    if (T < (b.waved || 0)) return;
    b.waved = T + 2;
    if (!busy) {
      if (!bench) y.ry = Math.atan2(b.x - y.x, b.z - y.z);
      gesture(y, 'wave', 1.3);
    }
    Sound.voice?.('you', 'happy');
    buzz(8);
    later(0.45, () => {
      if (b.gone || !b.R?.g.parent) return;
      if (!b.sit && !b.path?.length) b.ry = Math.atan2(y.x - b.x, y.z - b.z);
      b.wait = Math.max(b.wait || 0, 1.6);
      const [secs, right] = Waves.back(b, S.hints) || [];
      if (!secs) gesture(b, 'wave', 1.3), emote(b, 'heart', 1.5);
      else {
        b.wait = Math.max(b.wait, secs);
        b.waved = T + secs + 0.3;
        later(secs * 0.62, () => emote(b, right ? 'star' : 'heart', 1.4));
        if (right) later(1.2, () => (gesture(Town.you, 'cheer', 0.8), Sound.play('heart')));
      }
      Sound.voice?.(b.look, 'happy');
    });
  }
  function hitTable(c) {
    if (run.shut) return;
    if (c.doze) return Naps.cold(c) && todo({ k: 'tuck', o: c });
    if (c.sad && c.st !== 'eat') soothe(c);
    if (fits(c)) {
      jobs = jobs.filter((j) => j.k !== 'drop'); // you take it there yourself
      todo({ k: 'serve', o: c });
    }
    else if (c.st === 'order') {
      if (allBusy(c.dish)) {
        const id = S.bar[kitsFor(c.dish)[0]];
        if (!id || jobs.some(j=>j.o===c)) return;
        if (folk.some(o=>o!==c && o.nextUp && kitOf(o.dish)===kitOf(c.dish)))
          return toast('One order is already lined up.', 'kit:'+id);
        c.nextUp = !c.nextUp;
        return toast(c.nextUp ? D[c.dish].name+' is next. Tap again to cancel.' : 'Order taken out of the queue.', 'kit:'+id);
      }
      Sound.play('tap');
      todo({ k: 'cook', o: c });
    } else if (c.st === 'cook') {
      // still in the pan, or waiting on the slate
      const p = ready.find((p) => p.c === c),
        i = pans.findIndex((p) => p?.c === c);
      if (p) hitPass(p, c);
      else if (i >= 0) hitRing(i);
      else toast('It’s on its way!', 'food:' + c.dish, 1);
    } else if (c.st === 'eat') {
      // hello to somebody who is eating: a wave each, and a slightly bigger tip
      c.chat = 1;
      hail(c.b);
      S.hints.chat = 1;
      buzz(8);
    }
  }
  // what is under the finger inside the cafe: whatever is closest, and things that need you win
  function inner(px, py) {
    let best = null,
      bd = 1;
    const see = (x, y, z, r, fn) => {
      const q = World.project(x, y, z),
        d = Math.hypot(q[0] - px, q[1] - py) / r;
      if (d < bd) {
        bd = d;
        best = fn;
      }
    };
    for (let i = 0; i < pans.length; i++)
      if (pans[i]) {
        const [x, z] = Room.RING(i);
        see(Room.OX + x, 1.25, z, 34, () => hitRing(i));
      }
    for (let i=0;i<Room.BENCH.n;i++) if (!pans[i] && S.bar[i]) {
      const [x,z] = Room.RING(i);
      see(Room.OX+x,1.2,z,29,()=>{
        const c=folk.find(c=>c.st==='order' && kitsFor(c.dish).includes(i));
        if(c) return hitTable(c);
        toast('Tap a guest’s order to start cooking.', 'kit:'+S.bar[i]);
      });
    }
    if (held.length) for (let i = ready.length; i < 4; i++) see(Room.OX + Room.PASS(i)[0], 1.05, Room.PASS(i)[1], 30, () => todo({ k: 'drop' }));
    ready.forEach((p, i) => see(Room.OX + Room.PASS(i)[0], 1.15, Room.PASS(i)[1], 32, () => hitPass(p)));
    for (const d of soil) see(d.x, d.tb === undefined ? 0.05 : 0.85, d.z, d.tb === undefined ? 40 : 46, () => hitDirt(d));
    for (const c of folk)
      if (!c.b.sit) see(c.b.x, c.b.y + 0.9, c.b.z, 36, () => hail(c.b)); // on their way in or out
      else {
        const [tx, tz] = Room.TB[c.tb],
          r = c.st === 'eat' ? 36 : 54;
        see(c.b.x, c.b.y + 1.1, c.b.z, r, () => hitTable(c));
        see(tx, 0.8, tz, r, () => hitTable(c));
      }
    if (S.study) see(Room.OX + Study.AT[0], Study.AT[1] + 0.15, Study.AT[2], 34, openStudy);
    see(Room.BIN()[0], 0.4, Room.BIN()[1], 36, hitBin);
    for (const p of thirstyPots()) see(...plantAt(p), 44, () => todo({ k: 'water', o: p }));
    for (const o of Pets.all) if (o.g.visible) see(o.x, o.y + 0.4, o.z, 36, () => (Pets.pat(o), buzz(12)));
    const keys=Room.now.decor.find(p=>p.id==='piano');
    if(keys)see(Room.OX+keys.x,.85,keys.z,38,()=>{
      const P=Room.piano();
      if(!P)return toast('Leave a little space by the keys.','decor:piano');
      if(folk.some(c=>c.st==='keys'))return;
      if(held.length)return toast('Serve your plate first.','decor:piano');
      if(jobs.some(j=>j.k==='music')){stopPlaying();jobs=jobs.filter(j=>j.k!=='music');return}
      todo({k:'music',...P});
    });
    if(!best) see(...Room.boardAt,25,()=>sheet('menu'));
    if (!best) for (const b of Town.crew) see(b.x,(b.y||0)+1,b.z,27,()=>toast(STF[b.id].name+' · '+(b.off?'Taking a break':ROLES[b.duty.role][1]),'staff:'+b.id));
    return best;
  }
  function tapIn(px, py) {
    const fn = inner(px, py);
    if (fn) return fn();
    // an empty bit of floor: just go there
    const q = World.pick(px, py);
    if (q && Room.here(q[0]) && (!jobs.length || jobs[0].k === 'read')) todo({ k: 'go', at: Room.collide(q[0], q[1]) });
  }
  cv.addEventListener('pointerdown', (e) => {
    // A second thumb tap must not start a walk as the reader disappears.
    if (performance.now() - lineClosed < 420) return;
    Sound.start();
    if (sheetOn || talkOn || serviceCard() || phase === 'title' || phase === 'me' || Xmas.on) return;
    if (phase === 'fest') return hintFn?.();
    if (phase === 'arrive') return skipIntro();
    if (phase === 'season') return seasonDone();
    if (phase === 'decor') return Decorate.down(e);
    if (phase === 'open') {
      if (run.shut) return void (run.shut = Math.max(run.shut, 3.4)); // a tap skips the curtain call
      return tapIn(e.clientX, e.clientY);
    }
    if (Care.game.on) return Care.press();
    if (canWalk() && !fishPress()) hold(e);
  });
  addEventListener('pointermove', (e) => {
    if (!joy || joy.id !== e.pointerId) return;
    if (joy.mouse && !e.buttons) return void (joy = null); // let go where the page could not see it
    let dx = e.clientX - joy.x,
      dy = e.clientY - joy.y,
      L = Math.hypot(dx, dy);
    joy.far = Math.max(joy.far || 0, L);
    if (joy.src && !joy.on) {
      if (onTag(joy.src, e.clientX, e.clientY)) return; // a slow or slipping press is no walk
      joy.src.used = true;
    }
    if (L > DEAD + 5) joy.on = true;
    if (joy.mouse) return void ((joy.mx = e.clientX), (joy.my = e.clientY));
    if (L > STICK) {
      // the stick floats along behind the thumb, so turning back answers at once
      const k = 1 - STICK / L;
      joy.x += dx * k;
      joy.y += dy * k;
      dx -= dx * k;
      dy -= dy * k;
      L = STICK;
    }
    joy.px = dx;
    joy.py = dy;
    joy.push = clamp((L - DEAD) / (STICK - DEAD - 6), 0, 1);
  });
  // thumbs take turns on the line: only the one that came down last lets it go
  let lastDown = 0;
  addEventListener('pointerdown', (e) => (lastDown = e.pointerId), true);
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => e.pointerId === lastDown && Fish.release());
  icons($('deco'));
  $('deco').onclick = () => (Sound.play('tap'), decorate());
  icons($('snap'));
  icons($('cafeBtn'));
  $('snap').onclick = camera_;
  icons($('sweep'));
  $('sweep').onclick = () => {
    S.metal.on = S.metal.on ? 0 : 1;
    if (!S.metal.on) Detect.show(null);
    Sound.play('tap');
    save();
    nav();
  };
  let reeling = false; // this finger went down for the line
  const coveredTap = e => pressed.b && !pressed.b.startsWith('act') &&
    performance.now()-pressed.t < 500 && Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)<32;
  $('act').addEventListener('pointerdown', e => {
    if (!atOnce && coveredTap(e)) return;
    if (Care.game.on) return Care.press();
    reeling = canWalk() && fishPress();
  });
  const lift = (e) => {
    if (!joy || joy.id !== e.pointerId) return;
    const j = joy;
    joy = null;
    if (!canWalk()) return;
    if (j.src && !j.on) return buzz(6), press(j.src);
    if (e.type !== 'pointerup') return;
    // a tap that slipped a little is still a tap; only a real drag was steering. The finger's own time counts, not that of a phone that was busy.
    if (j.on && (e.timeStamp - j.t > 260 || j.far > 30)) return;
    buzz(6);
    if (!j.src) tapAt(e.clientX, e.clientY);
  };
  // with a mouse, the pointer shows what a click would do
  let hoverT = 0;
  cv.addEventListener('mousemove', (e) => {
    if (joy || phase === 'decor' || T - hoverT < 0.09) return;
    hoverT = T;
    const g = phase !== 'open' && canWalk() && under(e.clientX, e.clientY);
    lit = (g && g.o) || null;
    cv.style.cursor = (phase === 'open' ? inner(e.clientX, e.clientY) : g?.fn) ? 'pointer' : '';
  });
  cv.addEventListener('mouseleave', () => (lit = null));
  // on the window, not on the scene: a touch that began on a label may also end there
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  for (const t of ['touchend', 'touchcancel']) addEventListener(t, (e) => {
      if (!e.touches.length) Fish.release();
      const j = joy;
      if (!j || j.mouse || e.touches.length) return;
      // no finger is left, so nothing steers; if nobody said so, the press itself still counts
      const q = e.changedTouches[0];
      setTimeout(() => joy === j && lift({ pointerId: j.id, type: t === 'touchend' ? 'pointerup' : 'pointercancel', timeStamp: e.timeStamp, clientX: q ? q.clientX : j.x, clientY: q ? q.clientY : j.y }), 60);
    }, { passive: true, capture: true });
  // The big button works on pointerup, because a second finger never makes a click while the first one steers.
  const use = () => {
    if (near === REEL && canWalk() && T - pressT >= 0.35) return tooSoon();
    if (!near || !canWalk() || near === REEL || T - pressT < 0.35) return;
    const y = Town.you,
      n = near;
    Sound.start();
    buzz(10);
    dest = null;
    view.close = T + 1.4;
    if (Number.isFinite(n.at?.x)) y.ry = Math.atan2(n.at.x - y.x, n.at.z - y.z);
    n.fn();
  };
  $('act').addEventListener('pointerup', (e) => {
    if (reeling) return (reeling = false); // letting go of the line is no new cast
    const r = $('act').getBoundingClientRect();
    if (Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) >= r.width * 0.75) return;
    // the second half of a double tap: on what has just come up under the finger (Done, then this button), or on what the first half turned it into (Sit, then Stand up)
    const now = performance.now(),
      word = $('act').textContent,
      twice = (now - used.t < 450 && used.word !== word) || coveredTap(e);
    if (twice && !atOnce && !Fish.on) return;
    used = { t: now, word };
    use();
  });
  $('act').onclick = (e) => {
    if (!e.detail) use(); // keyboard and screen readers
  };
  // The second half of a double tap never presses what the first half brought under the finger: a dearer rod, the button of the next card.
  // Bubbles over heads and pans are left out: there quick hands are part of the game.
  let pressed = {},
    used = { t: -1e4, word: '' };
  addEventListener('click', (e) => {
    if (!e.detail || atOnce) return;
    const b = e.target.closest?.('button:not(#tags *)'),
      n = { b: b && b.id + b.className + JSON.stringify(b.dataset) + b.textContent, x: e.clientX, y: e.clientY, t: performance.now(), from: performance.now(), last: performance.now() };
    n.gap = n.t - pressed.last;
    // A finger that missed the button the first time is no double tap, and whoever keeps tapping gets through after a second.
    if (n.b && pressed.b && n.b !== pressed.b && n.t - pressed.t < 600 && n.t - pressed.from < 1000 && Math.hypot(n.x - pressed.x, n.y - pressed.y) < 30) {
      e.stopPropagation();
      e.preventDefault();
      pressed.t = pressed.last = n.t;
    } else if (!n.b && pressed.b && n.t - pressed.t < 450 && n.t - pressed.from < 900 && Math.hypot(n.x - pressed.x, n.y - pressed.y) < 30) pressed.t = pressed.last = n.t; // the button is gone and the finger still taps: a third tap is no wish to walk either
    else pressed = n;
  }, true);
  addEventListener('click', () => (pressed.t = pressed.from = performance.now())); // counted from when the work of the first press is done
  // no page zoom, no long-press menu, no double-tap zoom while playing
  for (const t of ['gesturestart', 'dblclick', 'contextmenu'])
    document.addEventListener(t, (e) => {
      if (!/input|textarea/i.test(e.target.tagName) && !e.target.closest?.('#lens .one img')) e.preventDefault(); // a photo is saved by holding it
    });
  // but whatever is longer than its box follows the finger: a list of hats, the album, a long evening on a phone on its side
  const slides = (e) => {
    if (e.closest?.('#sheet, #card, #title, #tray')) return true;
    for (; e && e !== document.body; e = e.parentElement) {
      if (e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1) continue;
      const c = getComputedStyle(e);
      if (/auto|scroll/.test(c.overflowX + c.overflowY)) return true;
    }
    return false;
  };
  let downX = 0,
    downY = 0;
  document.addEventListener('touchstart', (e) => ([downX, downY] = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true, capture: true });
  document.addEventListener(
    'touchmove',
    (e) => {
      const t = e.touches[0];
      // Safari may make no click of a touch whose move was stopped, so a thumb that rolls a little on a button is left alone. Bubbles and the stick listen to the finger itself.
      if (e.touches.length < 2 && e.target.closest?.('button:not(#tags *, #act)') && Math.hypot(t.clientX - downX, t.clientY - downY) < 10) return;
      if (e.cancelable && (e.touches.length > 1 || !slides(e.target))) e.preventDefault();
    },
    { passive: false },
  );
  $('main').onclick = () => {
    if (serviceCard() || sheetOn || talkOn) return;
    Sound.play('tap');
    if (bench) stand();
    else if (Doors.busy || (phase !== 'open' && !walk)) return;
    else if (phase === 'open') {
      // Backing out of the lesson is free. Don't wait for a hungry
      // guest to give up, record a lost order or bow for an empty shift.
      if (firstLesson()) {
        if (T - run.opened < .65) return; // a second tap on Open
        return closeDay();
      }
      if (run.shut || run.last) return;
      if (run.closing) {
        if (!atOnce && run.undoLeft > 3.5) return;
        run.closing = run.undoLeft = 0;
        nav();
        return toast('Staying open', 'icon:cup', 1);
      }
      run.closing = 1;
      run.undoLeft = 4;
      nav();
      toast(folk.length ? 'Closing after these guests.' : 'Closing in a moment.', 'icon:cup', 1);
    } else if (phase === 'evening') sleep();
    else if (phase !== 'morning') return;
    else if (!canReopen()) {
      if (tonight() === 'Bed') return sleep();
      clock = Math.max(clock, CLOSE * DAY_LEN);
      dawn();
      nightfall();
    } else {
      if (!S.total) return openCafe(); // nothing to choose on the first day
      if (caller()) return; // whoever goes straight to work every day meets the newcomers too, and reads the post
      const go = morningCard;
      inside(Town.you.x) ? veil(go) : go();
    }
  };
  addEventListener('keydown', (e) => {
    if (/input/i.test(e.target.tagName) || Xmas.on) return;
    // Ctrl, Alt and Cmd belong to the browser; and while Cmd is down a Mac never says that a letter was lifted
    if (e.ctrlKey || e.altKey || e.metaKey) return letGo();
    if (reader.open) { if (e.repeat) e.preventDefault(); return; }
    if (e.target.closest?.('#memory, #hint.cap, #movein, #gig, #season') && e.target.tagName === 'BUTTON') { if (e.repeat) e.preventDefault(); return; }
    if (Tides.on) return; // the native dialog handles Escape and keyboard activation
    if (e.key === 'Escape' && nameBox.open) return endName(false);
    if (e.key === 'Escape' && Oom.on?.visit) return Oom.leave();
    if (e.key === 'Escape' && sheetOn) return closeSheet();
    if (!sheetOn && !e.repeat && e.target.tagName !== 'BUTTON' && (talkOn || !$('card').hidden)) {
      // a paper with one big button: Enter presses it, Escape is "not yet"
      const go = (talkOn ? $('talk') : $('card')).querySelectorAll('.go');
      if (e.key === 'Enter' && go.length === 1) return e.preventDefault(), go[0].click();
      if (e.key === 'Escape' && !talkOn) return $('stroll')?.click();
    }
    if (Photo.on) return void (Photo.key(e.key), e.key.startsWith('Arrow') && e.preventDefault());
    if (phase === 'decor') return void (sheetOn || Decorate.key(e));
    keys[e.key.toLowerCase()] = 1;
    if (phase === 'arrive') return skipIntro();
    if (phase === 'season') return ['Enter', ' '].includes(e.key) && seasonDone();
    if (Stars.on) return e.key === 'Escape' ? Stars.end() : Stars.key(e.key) && e.preventDefault();
    if (Care.game.on && [' ', 'e', 'Enter'].includes(e.key)) return e.repeat ? undefined : Care.press();
    // the big button keeps the focus after a click: Enter and space on it must hold the line too
    const big = e.target === $('act') && [' ', 'Enter'].includes(e.key);
    if (big) e.preventDefault();
    if ((big || e.key.toLowerCase() === 'e' || (e.key === 'Enter' && e.target.tagName !== 'BUTTON')) && !e.repeat) (canWalk() && fishPress()) || use();
    if (/^[1-9]$/.test(e.key) && phase === 'open' && !sheetOn && !talkOn) {
      const c = folk.find((c) => c.tb === e.key - 1);
      if (c && c.st !== 'walk' && c.st !== 'leave') hitTable(c);
      else for (const d of soil) if (d.tb === e.key - 1) hitDirt(d);
    }
  });
  addEventListener('keyup', (e) => {
    Fish.release();
    delete keys[e.key.toLowerCase()];
  });
  // whatever was held is let go: the page may never hear of the end of it
  const letGo = () => {
    for (const k in keys) delete keys[k];
    joy = null;
    Fish.release();
  };
  addEventListener('blur', () => {
    letGo();
    Decorate.letGo();
    Stars.up();
  });
  // a mouse wheel also moves what only goes sideways: a row of colours, a shelf, the map
  addEventListener('wheel', (v) => {
    if (v.ctrlKey || v.shiftKey || !v.deltaY || v.target.closest?.('#tray')) return;
    for (let e = v.target; e && e !== document.body; e = e.parentElement) {
      const c = e.nodeType === 1 && getComputedStyle(e);
      if (!c) continue;
      if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(c.overflowY)) return;
      if (e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(c.overflowX)) return void (e.scrollLeft += v.deltaMode ? v.deltaY * 30 : v.deltaY);
    }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      keepNow();
      Sound.rest(true);
      letGo();
      Decorate.letGo();
    } else {
      const n = !elsewhere && newer();
      if (n) phase === 'title' ? fromTab(n) : S.started && aside();
      if (!elsewhere) Sound.rest(false), away();
      if (lost) curtain('The picture froze. Your café is safe.', 'Look again');
    }
    loop();
  });
  // on the title nothing has happened yet, and a write would only send away the tab that plays
  const keepNow = () => S.started && phase !== 'title' && (Gather.pocket(), save(true)); // what is still in the air is yours
  // phones often end a page without another word: this is the last chance to save
  addEventListener('pagehide', keepNow);
  // iPhones only allow sound after a finished tap, and stop it for calls
  for (const t of ['touchend', 'click', 'keydown']) addEventListener(t, () => phase !== 'title' && !elsewhere && Sound.start(), { passive: true });

  /* ---------- start ---------- */
  const hereAgain = () => away();
  let owed = 0, // hours the honesty jar was not opened for
    waits = false; // back in the middle of something else: the welcome waits until that is done
  const elsewise = () => talkOn || sheetOn || !['morning', 'open', 'evening'].includes(phase) || !$('card').hidden || $('veil').classList.contains('on') || Stars.on || Care.game.on || busy();
  function away() {
    // back again: the honesty jar, and on another real day what was promised
    if (!S.started || phase === 'title') return;
    steady(S);
    const gone = clamp((Date.now() - S.last) / 36e5, 0, 8);
    waits = elsewise();
    if (waits) return void (gone >= 0.08 && ((owed = Math.min(8, owed + gone)), (S.last = Date.now())));
    const N = S.next,
      day = N.day && N.day !== today(),
      h = Math.min(8, gone + owed),
      n = h < 0.08 ? 0 : awayPay(h),
      L = [],
      row = (pic, t, s) => L.push(`<div class="back"><i data-i="${pic}:64"></i><span><b>${t}</b>${s}</span></div>`);
    owed = 0;
    N.day = today();
    let end = null;
    if (day) {
      const p = S.pet && PETS.find((x) => x.id === S.pet);
      if (p) {
        const [k, c] = gainNeeded(4 + (coveLevel() >> 3));
        row('pet:' + p.id, `${esc(p.name)} missed you!`, `It found a present: +${c} <i data-i="icon:${itemPic(k, S.season)}:24"></i>`);
        Pets.greet();
      }
      const o = N.order;
      if (o && o.day !== today()) {
        const dup = S[o.kind][o.id];
        N.order = null;
        dup ? (S.coins += o.cost.coins || 0) : (S[o.kind][o.id] = 1);
        if (o.kind === 'things') Decor.restock(S.things);
        row(o.pic, 'Your order is here!', dup ? 'You have one now, so Pell paid you back.' : esc(o.name));
      }
      if (N.story && N.story.day !== today()) {
        end = Tomorrow.BY[N.story.who];
        N.story = null;
        N.heard[end.who] = 1;
        if (REG[end.who]) S.pts[end.who] = (S.pts[end.who] || 0) + 2;
        row('gift:letter', `A letter from ${whoIs(end.who)}!`, 'The end of the story');
      }
    }
    if (h >= 0.08 && grown() >= 1) {
      const got = payIn();
      row('icon:pig' + S.bank.pig, 'Your piggy bank grew!', `+${num(got)} <i data-i="icon:coin:24"></i> from Penny’s bank`);
    }
    if (day && S.boxes + S.gold > 0) row('icon:parcel', S.boxes + S.gold === 1 ? 'One parcel waiting' : (S.boxes + S.gold) + ' parcels waiting', 'Tap your coins to open them.');
    if (h >= 0.08 && Study.done(S.study)) (rang = S.study.id), row('icon:tray', 'Your new recipe is ready!', 'It’s waiting under its lid.');
    if (giftDue() && (day || h >= 3)) row('icon:parcel', 'A tide gift is waiting', 'Tap your coins to collect it.');
    if (h >= 3 && S.study && !Study.done(S.study)) row('icon:book', 'Learning ' + D[S.study.id].name, 'Check your progress in Recipes.');
    if (h >= 3 && S.letter) row('gift:letter', 'A letter for ' + whoIs(S.letter.to), 'It’s still in your bag.');
    if (n < 1 && !L.length) return;
    if (n > 0) (S.last = Date.now()), (S.coins += n); // yours at once, seen after the tap
    save();
    talk(
      `<div class="returnRows">${L.join('')}${n > 0 ? `<p class="jar"><i data-i="icon:coin:34"></i>Guests left you ${exact(n)} Cove Coin${n === 1 ? '' : 's'}.<br><small>The jar fills for up to 8 real hours.</small></p>` : ''}</div><button class="go">${end ? 'Read the letter' : 'Lovely'}</button>`,
      onShift('keep')[0] ? 'staff-' + onShift('keep')[0] : 'you',
      'Welcome back!',
    );
    $('talk').onclick = (e) => {
      if (e.target.closest('.go')) {
        endTalk();
        if (n > 0) earn(0), Sound.play('buy');
        save();
        if (end) letter(end);
      }
    };
  }
  function letter(q) {
    talk(`<div class="tale returnRows"><h2>${esc(q.name)}</h2><details class="readStory"><summary>How it began</summary>${taleWords(q.tell)}</details>${taleWords(q.end)}<small>Saved in Bedtime letters at home</small></div><button class="go">What a story!</button>`, q.who, whoIs(q.who));
    Sound.play('open');
    $('talk').onclick = (e) => e.target.closest('.go') && (endTalk(), Sound.play('heart'));
  }
  // The name hangs on a small sign; one tap on it and it can be changed.
  function titleText() {
    $('nameTag').hidden = $('hasCode').hidden = S.started;
    const own = $('cafe').value.trim();
    $('tagName').textContent = own && own !== CAFE ? own : 'Name your cafe'; // the title already says Rosie's Cafe
    $('sub').textContent = S.started ? (S.name === CAFE ? `Day ${S.total + 1}` : `${S.name}, day ${S.total + 1}`) : '';
  }
  // Some full-screen tablet keyboards overlay the game without resizing the page.
  // Keep the field at the top even when the browser reports the full screen.
  const nameBox = document.createElement('dialog');
  nameBox.id = 'cafeEditor';
  nameBox.setAttribute('aria-label', 'Cafe name');
  nameBox.innerHTML = '<div><button type="button" class="buy" data-finish>Done</button></div>';
  document.body.append(nameBox);
  const finishName = nameBox.querySelector('[data-finish]');
  let editing = null;
  function placeName() {
    if (!editing) return;
    const v = window.visualViewport;
    nameBox.style.setProperty('--nameY', (v?.offsetTop || 0) + 'px');
  }
  function editName(field) {
    if (editing) return;
    const spot = document.createComment('cafe name');
    editing = { field, spot, before: field.value };
    field.replaceWith(spot);
    finishName.before(field);
    field.hidden = field.readOnly = false;
    field.setAttribute('aria-label', 'Cafe name');
    field.setAttribute('enterkeyhint', 'done');
    finishName.textContent = field.id === 'nm' ? 'Save' : 'Done';
    placeName();
    nameBox.showModal();
    field.focus({preventScroll:true});
    field.select();
  }
  function endName(keep) {
    if (!editing) return;
    const { field, spot, before } = editing;
    const title = field.id === 'cafe';
    if (!keep) field.value = before;
    nameBox.close();
    field.hidden = title;
    field.readOnly = !title;
    spot.replaceWith(field);
    editing = null;
    if (title) titleText();
    else if (keep) {
      S.name = field.value.trim() || S.name;
      field.value = S.name;
      repaint();
      save(true);
      toast('Fresh paint!');
    }
  }
  window.visualViewport?.addEventListener('resize', placeName);
  window.visualViewport?.addEventListener('scroll', placeName);
  $('nameTag').onclick = () => editName($('cafe'));
  $('sheet').addEventListener('click', e => { if (e.target.id === 'nm') editName(e.target); });
  finishName.onclick = () => endName(true);
  nameBox.oncancel = e => { e.preventDefault(); endName(false); };
  nameBox.onclick = e => { if (e.target === nameBox) endName(false); };
  nameBox.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); endName(true); }
  };
  $('me').addEventListener('keydown', e => e.key === 'Enter' && !e.isComposing && e.target.tagName === 'INPUT' && (e.preventDefault(), e.target.blur()));
  $('start').onsubmit = (e) => e.preventDefault();
  // a plain tap: some frames do not let a page send forms, and Play would do nothing there
  $('go').onclick = () => {
    if (!Town.you) return;
    fromTab(newer());
    if (Look.full) Full.go(true);
    Sound.start();
    Sound.play('bell');
    if (!S.started) {
      S.name = $('cafe').value.trim() || CAFE;
      S.started = true;
    }
    $('title').hidden = true;
    $('cafe').blur();
    // the Christmas card, every time the game is opened; the tests may leave it out, a player cannot
    if (location.hash === '#test' && !window.withCard) return play();
    phase = 'gift';
    painted = '';
    Xmas.start(play);
  };
  function play() {
    painted = '';
    $('hud').hidden = false;
    Copies.put();
    const back = S.total > 0;
    morning();
    later(5, giveBack);
    const went = () => {
      if (!back) return;
      S.last = Math.min(lastSeen, Date.now());
      away();
    };
    // the first time: who are you? Then the flight over the cove
    if (!S.mirror) mirror(() => ashore(went));
    else if (!back && !S.gran.hello && !S.served && !bagged()) ashore();
    else went();
  }
  let lastT = 0;
  // what lies behind a paper is out of reach of the Tab key too
  const BEHIND = ['hud', 'nav', 'main', 'cafeBtn', 'act', 'tags', 'snap', 'sweep', 'deco'];
  let behind = false;
  // A second tap can arrive before the next animation frame. Change input
  // ownership with the panel itself so the first tap back reaches its button.
  // The recipe reveal is a card, not a sheet. It owns the screen through
  // both taps, including the part of the reward button over Last orders.
  function serviceCard() {
    return phase === 'open' && !$('card').hidden;
  }
  function syncBehind() {
    const blocked = sheetOn || talkOn || serviceCard();
    if (behind === blocked) return;
    behind = blocked;
    for (const id of BEHIND) $(id).inert = behind;
  }
  function tick(dt) {
    if (reader.open || $('quickPanel').open) return;
    if (waits && !elsewise()) away();
    if (Scrapbook.on) return;
    if (Bond.on && (busy() || !['morning', 'evening'].includes(phase) || inside(Town.you.x))) apart();
    passTime(dt);
    if (!sheetOn && !talkOn && !serviceCard()) step(dt);
    move(dt);
    Doors.tick(dt);
    Bubbles.tick(dt);
    tickSoon(dt);
    if (arrival) tickArrive(dt);
    Guide.tick(dt, S.hints);
    Gather.tick(dt);
    if (Fish.on && (!walk || bench)) Fish.leave();
    if (!sheetOn && !talkOn) Fish.tick(dt);
    // the last cast is done: a moment to look at the catch, and the rod goes back
    lentT = Fish.on && lending() && !castsLeft() && ['ready', 'show'].includes(Fish.state) ? lentT + dt : 0;
    if (lentT > 3.4) (lentT = 0), Fish.leave(), toast('Finlo has his rod back. See you tomorrow!', 'icon:t-rod');
    if (phase !== 'title') Projects.tick(dt);
    if(unveiling)roomMoment(dt);
    metalTick(dt);
    eclipse();
    Xmas.on ? Xmas.tick(dt) : Eclipse.on ? Eclipse.tick(dt, T) : Music.on ? Music.tick(dt, T) : Movein.on ? Movein.tick(dt) : Gran.on ? Gran.tick(dt) : Oom.on ? Oom.tick(dt) : Tides.on ? Tides.tick(dt) : comer(dt);
    Sights.tick(dt);
    sight();
    Night.tick(dt);
    if (saveSoon && (saveSoon -= dt) <= 0) {
      saveSoon = 0;
      save();
    }
    tickBag(dt);
    studyTick(dt);
    for (const f of floats) f.t += dt;
    floats = floats.filter((f) => f.t < 1.35);
    for (const b of bits) {
      b.t += dt * 1.5;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 200 * dt;
    }
    bits = bits.filter((b) => b.t < 1);
    if (['open', 'morning', 'evening'].includes(phase)) hud();
  }
  let running = false,
    sheetT = 0;
  function frame(ms) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!Pace.due(ms, sheetOn)) return; // pace.js: at most 60 pictures a second, or 120 on a quick computer
    const now = ms / 1000,
      dt = lastT ? Math.min(0.05, now - lastT) : 0;
    lastT = now;
    if (!reader.open && !$('quickPanel').open) T += dt;
    whole(tick, dt);
    // behind a sheet the town stands still, so one picture a second is plenty, and the phone stays cool
    if (sheetOn && !unveiling && !dirty && !resized && T - sheetT > 0.4 && T - drawnT < 1) return;
    if (!sheetOn||unveiling) sheetT = T;
    drawnT = T;
    whole(draw, dt);
  }
  // one thing that goes wrong must not stop the picture or the clock: it is told once, and the next moment tries again
  let tripped = '';
  function whole(part, dt) {
    try {
      part(dt);
    } catch (e) {
      if (tripped !== String(e)) (tripped = String(e)), console.error(e);
    }
  }
  let drawnT = 0;
  // the only loop: stopped while the page is hidden, while the graphics are lost, and while another tab plays
  function loop(on = !document.hidden && !lost && !Start.dead && !elsewhere) {
    if (location.hash === '#test' || on === running) return;
    running = on;
    lastT = 0;
    Pace.wake();
    if (on) requestAnimationFrame(frame);
  }
  let lost = false,
    elsewhere = false;
  // The phone took the graphics back (too many apps). three.js builds everything again if it returns; if not, a tap reloads the page. The cafe is saved either way.
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    keepNow();
    loop();
    clearTimeout(lostT);
    lostT = setTimeout(() => lost && !document.hidden && curtain('The picture froze. Your café is safe.', 'Look again'), 2500);
  });
  cv.addEventListener('webglcontextrestored', () => {
    lost = false;
    clearTimeout(lostT);
    if (!elsewhere) $('curtain')?.remove();
    painted = '';
    World.redo();
    loop();
  });
  let lostT = 0;
  // the whole screen says one thing and has one button
  function curtain(words, button) {
    if ($('curtain')) return;
    const e = document.createElement('div');
    e.id = 'curtain';
    e.innerHTML = `<div><p>${esc(words)}</p><button class="go">${esc(button)}</button></div>`;
    e.querySelector('button').onclick = () => location.reload();
    document.body.append(e);
  }
  function aside() {
    elsewhere = true;
    Scrapbook.close();
    loop();
    Sound.rest(true);
    curtain('Your café is open in another tab.', 'Play here');
  }
  // two tabs with one cafe: whoever saved last plays on, the other one steps aside instead of writing over it
  addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue || elsewhere) return;
    if (S.started && phase !== 'title') aside();
    else fromTab(e.newValue);
  });
  // on the title: the cafe as the other tab left it
  function fromTab(raw) {
    const x = raw && readSave(raw);
    if (!x?.started) return;
    wrote = raw;
    S = x;
    lastSeen = S.last;
    delete S.paintSeason;
    titleText();
    repaint();
  }
  delete S.paintSeason;
  titleText();
  wearNow(S);
  Start.far(0);
  // The cove is laid out in small bites between paints, so the title appears at once and its boat keeps sailing.
  const bites = new MessageChannel(),
    laying = layOut();
  bites.port1.onmessage = () => {
    const end = performance.now() + 12;
    let r;
    try {
      do r = laying.next();
      while (!r.done && !r.value?.then && performance.now() < end);
    } catch (e) {
      const gl = /WebGL/i.test(e.message);
      if (!gl) console.error(e);
      if (Start.ready) return; // only something extra failed
      Start.fail(gl ? 'This game needs 3D graphics (WebGL) to run.' : 'The cove tripped over something.');
      return;
    }
    if (r.done) return;
    if (r.value?.then) r.value.then(more, more);
    else more();
  };
  const more = () => bites.port2.postMessage(0);
  more();
  function* layOut() {
    const test = location.hash === '#test';
    for (const k of World.load(cv, { keep: test })) {
      if (k) Start.far(k);
      yield;
    }
    Service.init(World.scene);
    Fish.init({
      calm,
      you: () => Town.you,
      rod: () => Math.max(1, S.tool.rod),
      // your own rod: as often as you like. Finlo's: a few casts a day
      may() {
        if (!lending()) return true;
        const n = castsLeft();
        if (!n) return false;
        S.lent = [S.total, LENT - n + 1];
        saveSoon = 1.2;
        toast(['Last cast with Finlo’s rod today', 'One more cast after this one', 'Finlo’s rod · You each get half the coins'][n - 1], 'icon:t-rod', 1);
        return true;
      },
      bait: () => S.baitOn || 0,
      odd() {
        if (S.finlo < 3 || !Object.keys(S.fish).length) return null;
        const L = gemsOf('sea').filter((t) => !S.gems[t.id] && t.rod <= S.tool.rod);
        S.deep = L.length ? (S.deep || 0) + 1 : 0; // at the latest every thirtieth time
        if (L.length && (Math.random() < 0.045 || S.deep > 30)) {
          S.deep = 0;
          return { ...rnd(L), gem: 1, size: 2, cm: [30, 50], shade: 'round' };
        }
        const missing=JUNK.filter(j=>!S.junk[j.id]);
        if(!contestOn() && missing.length===JUNK.length && Object.keys(S.fish).length>=5) return rnd(missing);
        return Math.random() > Math.max(.08,0.15 - 0.018 * S.tool.rod) ? null : rnd(missing.length?missing:JUNK);
      },
      model: Treasure.model,
      night: () => World.night || 0,
      rain: () => weather() === 'rain',
      season: () => S.season,
      has: (id) => S.own[id],
      first: (id) => !S.fish[id],
      fresh: () => !Object.keys(S.fish).length,
      play: (k) => Sound.play(k),
      buzz,
      caught: (f, cm, times) => Town.caught(f, cm, times),
      changed: () => nav(),
    });
    Gather.init({
      calm,
      you: () => Town.you,
      season: () => S.season,
      shiny: shinyOdds,
      day: () => S.total,
      taken: () => S.taken,
      part: () => S.part,
      leaves: () => SEASONS[S.season].tree,
      award: (kind, shiny) => Town.award(kind, shiny),
      keep: () => Town.foundKeep(),
      swing(what, secs) {
        const y = Town.you;
        if (what) gesture(y, what === 'log' ? 'chop' : 'shake', secs);
        else if (['chop', 'shake'].includes(y.act)) y.act = null;
      },
      hit(what, left) {
        buzz(14);
        Sound.play(what === 'log' ? 'chop' : 'shake', left);
      },
      thud: () => Sound.play('thud'),
    });
    Movein.init({
      calm, buzz, say: (b, text) => readLine(b, text, Movein.on?.name), emote, icons,
      you: () => Town.you,
      body: (look, x, z) => Town.body(look, x, z),
      go: (b, dt, sp) => Town.go(b, dt, sp),
      built: () => World.setHomes(standing()),
    });
    Eclipse.init({
      calm, say, emote, veil,
      you: () => Town.you,
      body: (look, x, z) => Town.body(look, x, z),
      kill: (b) => Town.kill(b),
      pose: (b, t, dt, o) => Town.pose(b, t, dt, o),
    });
    Music.init({
      calm, say, emote, veil,
      you: () => Town.you,
      body: (look, x, z) => Town.body(look, x, z),
      kill: (b) => Town.kill(b),
      pose: (b, t, dt) => Town.pose(b, t, dt),
    });
    Scrapbook.init(KEY);
    Gran.init({
      calm, emote, veil,
      body: (look, x, z) => Town.body(look, x, z),
      kill: (b) => Town.kill(b),
    });
    Xmas.init({ calm, veil, body: (look, x, z, ry) => Town.body(look, x, z, ry), kill: (b) => Town.kill(b) });
    Doors.init({ calm });
    Noses.init({ body: (look, x, z) => Town.body(look, x, z), pose: (...a) => Town.pose(...a), kill: (b) => Town.kill(b) });
    Oom.init({ calm, veil, you: () => Town.you });
    Sights.init({ emote, blocked: eyeBlocked, you: () => Town.you });
    Night.init({
      code: () => (Code.forgets() ? Code.now : ''),
      calm, buzz, emote, icons, esc, num: exact,
      you: () => Town.you,
      home: nestNow,
      petBed: () => !!S.care.bed,
      day: () => ({ n: S.total, season: S.season, weather: weather(), bed: Nest.now.decor.find((p) => HOMEWARE.some((h) => h.id === p.id && h.kind === 'bed'))?.id }), // how to wake (homeways.js)
      dress: () => (wearNow(S), Town.dress()),
      snap: () => camera(1),
    });
    Projects.init({
      builder:(x,z)=>Town.body('burl',x,z),
      poseBuilder:(b,dt)=>Town.pose(b,T,dt),removeBuilder:b=>Town.kill(b),
      calm,
      buzz,
      open,
      have,
      paid,
      canPay,
      you: () => Town.you,
      pals: () => Town.pals,
      town: () => S.town,
      season: () => S.paintSeason ?? S.season,
    });
    yield* worldly();
    yield;
    size();
    Town.dress();
    yield;
    camera(1, 0);
    yield Start.far(0.92);
    // shaders are made ready on another thread where the phone can; without this the first steps would stutter
    if (!test) {
      World.R.debug.checkShaderErrors = false;
      yield Promise.race([World.ready(), new Promise((f) => setTimeout(f, 6000))]);
      Start.far(0.97);
      yield;
    }
    if (window.ResizeObserver) new ResizeObserver(() => (resized = true)).observe(cv);
    else addEventListener('resize', () => (resized = true));
    Pace.begin();
    look();
    draw(0);
    yield;
    Start.ready = true;
    Start.far(1);
    $('load').hidden = true;
    $('go').disabled = false;
    $('title').classList.add('in');
    document.fonts?.load?.('20px "Yusei Magic"').then(() => {
      World.signs?.forEach((f) => f());
    });
    window.claude?.hot?.snapshot?.(() => S);
    connect();
    loop();
    if (test)
      window.game = {
        tease,
        icons,
        enter: (id, on) => (Town.host && (Town.host = void Town.kill(Town.host)), doorway(on, id)),
        toStand,
        goShop,
        SHELF,
        get page() {
          return page;
        },
        get S() {
          return S;
        },
        get phase() {
          return phase;
        },
        get folk() {
          return folk;
        },
        get clock() {
          return clock;
        },
        set clock(v) {
          clock = v; // for the tests
        },
        get walk() {
          return walk;
        },
        get near() {
          return near;
        },
        get level() {
          return Pace.level;
        },
        Town,
        tick(dt) {
          T += dt;
          tick(dt);
        },
        draw,
        camera,
        frame(dt) {
          T += dt;
          tick(dt);
          draw(dt);
        },
        reach,
        tapAt,
        carePet: (o) => careBar(o),
        goFish, knock, save, mover,
        away,
        metalMap,
        photoWish, gigOn, gig,
        cameraGift,
        photo: camera_,
        metalDig,
        toast,
        set atOnce(v) {
          atOnce = v;
        },
        under,
        clear: () => (queue.length = 0),
        giveWay,
        halt: () => ((dest = onArrive = null), bench && stand(), halt(Town.you)),
        sitOn,
        standUp: stand,
        wish,
        plants: dryPlants,
        hitBin,
        hitStudy,
        pour: (o) => todo({ k: 'water', o }),
        get dest() {
          return dest;
        },
        hitTable,
        serve,
        granTin,
        granHome,
        hitRing,
        hitDirt,
        hitPass,
        tapIn,
        fits,
        panState,
        get pans() { return pans; },
        get held() { return held; },
        get ready() { return ready; },
        get soil() { return soil; },
        get jobs() { return jobs; },
        set soil(v) { soil = v; },
        openCafe,
        morningCard,
        evening,
        sleep, num, sitOn,
        // to bed from wherever you are (tests)
        bed() {
          stroll();
          for (const i of $('card').hidden ? [] : [1]) card();
          if (phase === 'morning') (clock = CLOSE * DAY_LEN), nightfall();
          for (let i = 0; i < 60 && phase === 'fest'; i++) hintFn?.();
          card();
          nextDay();
          if (phase === 'season') seasonDone();
        },
        doorway,
        dig,
        icons,
        petBar: careBar,
        feed,
        water,
        playWith,
        petPower,
        doWay,
        mirror,
        Stargaze,
        give,
        bonus,
        treasure,
        tapHome,
        decorate,
        // plays one sensible move, for tests
        auto(skill = 1) {
          if (jobs[0]?.on) return hitDirt(jobs[0].o), 'scrub';
          if (jobs.length > 1 || phase !== 'open') return '';
          for (let i = 0; i < pans.length; i++) if (pans[i] && !pans[i].chef && ['cue', 'gold', 'brown', 'burnt'].includes(panState(pans[i])) && Math.random() < skill) return hitRing(i), panState(pans[i] || { t: 0, len: 1 });
          const z = folk.find((c) => Naps.cold(c));
          if (z) return hitTable(z), 'tuck';
          const s = folk.find((c) => fits(c) && !jobs.some((j) => j.o === c));
          if (s) return hitTable(s), 'serve';
          if (ready.length && !Town.has('run') && held.length < hands3()) return hitPass(ready[0]), 'pick';
          const o = !Town.has('cook') && folk.find((c) => c.st === 'order' && !jobs.some((j) => j.o === c));
          if (o) return hitTable(o), 'order';
          if (binFull() && !Town.has('clean')) return hitBin(), 'bin';
          if (soil.length && !Town.has('clean')) return hitDirt(soil[0]), 'clean';
          return '';
        },
        sheet,
        closeSheet,
        stars,
        avg,
        awayPay,
        earn,
        hud,
        wageOf,
        goals,
        gain,
        harvest,
        canPay,
        costHtml,
        merge,
        pay,
        addXp,
        coveLevel,
        levelPart,
        trainCost,
        toolStep,
        UNLOCKS,
        equip,
        kitsFor,
        allBusy,
        setBar,
        placeKit,
        nextKits,
        get run() {
          return run;
        },
        flow: (n) => ((flow = n), showFlow(n)), // for pictures
        morning,
        arrived,
        festival,
        turnDay,
        prizes,
        granPost,
        stroll,
        repaint,
        setClock: (part) => (clock = part * DAY_LEN), // for pictures
        nightfall,
      };
    // while the title is read: look at the whole town once, so the first walk is planned at once
    while (Walk.warm(400)) yield;
    // and draw two portraits, a thing and a person: the first ones make a second set of shaders, which would hold up the first sheet
    if (test) return;
    // the gardens round the shops and round your house, so that the first door opens sooner
    for (const [who, r] of [['shop', [Shops.W, Shops.D]], ['home', NESTS[S.nest.size].size]]) yield* Outlook.grow(who, { W: r[0], D: r[1], season: S.paintSeason ?? S.season });
    Pics.when('food', S.special || onMenu()[0].id, cv, () => {});
    Pics.when('folk', 'you', cv, () => {});
    yield* Sound.bake();
  }
}
