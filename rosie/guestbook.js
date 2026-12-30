// The café book. Only what stands in the café earns the new bonuses.
// Ownership rewards in the original shop and furniture in the house stay as they were.
const GuestBook = (() => {
  const themes = {
    garden: { title: 'Garden', guest: 'Sorrel', look: { sp: 'rabbit', col: '#ffdab8', acc: 'flower', ac: '#ffb253' } },
    sea: { title: 'Seaside', guest: 'Mica', look: { sp: 'otter', col: '#875342', acc: 'beret', ac: '#28b8b1' } },
    snug: { title: 'Reading nook', guest: 'Inky', look: { sp: 'cat', col: '#616680', acc: 'glasses', ac: '#eaa03b' } },
    play: { title: 'Playful' },
    art: { title: 'Handmade' },
  };
  // These keepsakes never enter the shop or the parcel pool.
  const gifts = [
    { id: 'dewjar', name: 'Sea glass posy', on: 'shelf', w: 0.32, d: 0.23 },
    { id: 'blossomframe', name: 'Wildflower trio', on: 'wall', w: 1.08, d: 0.09, low: 0.49, top: 0.56 },
    { id: 'tiderug', name: 'Tide pool rug', on: 'rug', w: 2.28, d: 2.28 },
    { id: 'seastar', name: 'Little sun star', on: 'shelf', w: .395, d: .202 },
  ];
  for (const x of gifts) Decor.BY[x.id] = x;
  const { dot, ball, flat, flower, lie } = Decor.tools, { low } = Houses.parts;
  Object.assign(Decor.MAKE, {
    seastar(k) { Tides.keepsake(k); },
    dewjar(k) {
      ball(k, '#4dbeb6', [0, 0.098, 0], [0.107, 0.106, 0.09]);
      low(k, '#a5eee0', [0, 0.18, 0], 0.06, 0.05, 1, 10);
      dot(k, '#e8fff5', [-0.045, 0.125, 0.073], [0.014, 0.022, 0.008]);
      for (const i of [-1, 0, 1]) {
        const x = i * 0.078, y = i ? 0.27 : 0.33;
        k.lo('#619c76', [x / 2, (y + 0.17) / 2, 0], 0.011, y - 0.13, 0.012, 0, [0, 0, -i * 0.62]);
        flower(k, i ? '#fffbed' : '#ff8891', x, y, 0.015, i ? 0.032 : 0.04);
      }
    },
    blossomframe(k) {
      k.lo('#976145', [0, 0, 0], 1.04, 0.97, 0.069, 0.043);
      k.lo('#fff0cc', [0, 0, 0.036], 0.93, 0.86, 0.02, 0.02);
      flat(k, '#b9e0d3', [0, 0, 0.053], 0.369, 0.369, 0.013);
      for (const i of [-1, 0, 1]) {
        k.lo('#458576', [i * 0.09, -0.105, 0.068], 0.024, 0.415, 0.02, 0, [0, 0, -i * 0.52]);
        flower(k, ['#fa8d82', '#fffaf3', '#ffd558'][i + 1], i * 0.18, i ? 0.045 : 0.156, 0.086, i ? 0.077 : 0.09);
      }
      dot(k, '#ffc263', [0, 0.495, 0.032], 0.057);
    },
    tiderug(k) {
      for (const [r, y, col] of [[1.14, 0.012, '#387f93'], [1.085, 0.018, '#ffe4ae'], [1, 0.024, '#63bcb5'], [0.91, 0.03, '#8dd4c3']]) low(k, col, [0, y, 0], r, 0.008, 1, 42);
      for (let i = 0; i < 14; i++) {
        const a = i * Math.PI / 7, x = 0.776 * Math.sin(a), z = 0.776 * Math.cos(a);
        dot(k, i % 2 ? '#fff2bc' : '#fff6eb', [x, 0.037, z], [0.06, 0.006, 0.109], undefined, [0, a, 0]);
      }
      for (const [x,z,r] of [[0,0,0.38],[0.42,0.38,0.11],[-0.43,-0.27,0.13]]) {
        for (let i=0;i<5;i++) {
          const a = i * 2 * Math.PI / 5;
          dot(k,'#ef887b',[x + Math.sin(a)*r*.46,.039,z + Math.cos(a)*r*.46],[r*.29,.007,r*.64],undefined,[0,a,0]);
        }
        lie(k,'#ffcd8c',[x,.05,z],r*.19,.17);
      }
    },
  });
  function theme(d) {
    const id = Decor.design(d.id);
    if (/fern|leaf|tree|plant|palm|monstera|cactus|flower|daisy|dewjar|vase|fruit|olive|pressed|blossom|lemon|chime|garden|green|season/.test(id)) return 'garden';
    if (/sea|fish|boat|gull|ocean|tank|tide|whale|reef|beach|shell|wave|water|pond|glass|ship|pearl|anchor|light|aquarium|barrel|rope|rain|ojar|fountain|chest|lifering/.test(id)) return 'sea';
    if (d.on === 'rug' || /book|chair|sofa|lamp|fire|candle|moon|nook|seat|cushion|clock|slsea|bench|wood/.test(id)) return 'snug';
    if (/teddy|bear|duck|owl|cat|swing|carousel|kettle|cake|tea|cup|globe|statue|toad|puppy|luggage|armour|star|mouse/.test(id)) return 'play';
    return 'art';
  }
  const prefer = {
    garden: ['rabbit','frog','poppy','juniper','nutmeg','hush','olive','basil'],
    sea: ['otter','finlo','bram','pell','thimble','curtis'],
    snug: ['bear','hedgehog','quill','burl','tumble','penny','truffle'],
    play: ['mouse','cat','nim','rusty','mabel','rory'],
    art: ['fox','swatch','marlo','iris'],
  };
  const styleOf = (c) => c.specialVisit || Object.keys(prefer).find((k) => prefer[k].includes(c.who || c.look?.sp)) || 'art';
  const fixed = new Set(FIXED.map((x) => x.id)), valid = (d) => d && !fixed.has(d.id);
  const effects = (d) => {
    const k = theme(d);
    return { theme: k, group: d.board || Decor.design(d.id).replace(/\d+$/, ''), soft: k === 'snug' || k === 'garden' || d.on === 'rug' };
  };
  function read(S, list = S.decor) {
    const pieces = [], kinds = new Set(), surfaces = new Set(), styles = new Map();
    let easy = 0, mood = 0, features = 0;
    for (const p of list) {
      const d = Decor.BY[p.id];
      if (!valid(d)) continue;
      const f = effects(d), key = f.group;
      pieces.push({ p, ...f });
      if (kinds.has(key)) continue;
      kinds.add(key);
      if (d.feature) features++;
      surfaces.add(Fittings.tableTop(p) ? 'table' : d.on);
      const n = styles.get(f.theme) || 0;
      styles.set(f.theme, n + 1);
      if (n < 2) mood++;
      if (f.soft) easy++;
    }
    const set = +(S.cset !== 'pine') + +(S.tset !== 'pine') + +(S.cloth !== 'none'),
      finish = +(S.wall !== 'cream') + +(S.floor !== 'oak');
    const comfort = Math.min(8, 2 * Math.min(3, easy) + set + +(pieces.length > 0));
    // Two different centrepieces earn the full space premium. Copies are cosmetic.
    const space = features > 1 ? 15 : features ? 10 : 0;
    const atmosphere = 2 * Math.min(8, mood + +(surfaces.size > 1) + +(set > 0) + +(finish > 0)) + space;
    return { pieces, kinds, surfaces, styles, comfort, atmosphere, features, space };
  }
  let previous, room;
  function current(S) {
    const p = previous;
    if (!p || p.list !== S.decor || p.len !== S.decor.length || p.t !== S.tset || p.c !== S.cset || p.f !== S.floor || p.w !== S.wall || p.l !== S.cloth) {
      previous = {list: S.decor, len: S.decor.length, t: S.tset, c: S.cset, f: S.floor, w: S.wall, l: S.cloth};
      room = read(S);
    }
    return room;
  }
  const wishes = [
    ['first', 'A personal touch', 'Place a piece you chose for the café.', (s) => s.kinds.size > 0, 'dewjar'],
    ['little', 'Something to look at', 'Set a trinket on a dining table.', (s) => s.surfaces.has('table'), 'garden'],
    ['leaf', 'A softer landing', 'Pair a rug with a garden piece.', (s) => s.pieces.some(({p})=>Decor.BY[p.id].on==='rug') && s.pieces.some(({p,theme})=>theme==='garden' && Decor.BY[p.id].on!=='rug'), 'blossomframe'],
    ['layers', 'From floor to wall', 'Use three surfaces. Try the floor, a wall and a table.', (s) => s.surfaces.size >= 3, 'sea'],
    ['cosy', 'A corner for one', 'Put a light near a book or a soft seat.', (s) => s.pieces.some(({p}) => /lamp|candle|fire/.test(p.id) && s.pieces.some(({p:q}) => /book|chair|sofa|nook|bench/.test(q.id) && Math.hypot(q.x-p.x,q.z-p.z) < 3)), 'snug'],
    ['mix', 'A room of your own', 'Mix three styles across five different pieces.', (s) => s.styles.size >= 3 && s.kinds.size >= 5, 'tiderug'],
  ];
  const achieved = (S,k) => !!S.design?.[k];
  const ready = (S) => wishes.filter(([id,,,test]) => !achieved(S,id) && test(current(S)));
  function complete(S) {
    const fresh = ready(S);
    for (const [id,,,,prize] of fresh) {
      (S.design ||= {})[id] = true;
      if (Decor.BY[prize]) {
        S.things[prize] = 1;
        S.known['decor:' + prize] = 2;
      }
    }
    return fresh;
  }
  const reward = (key) => themes[key] ? themes[key].guest + ' can visit' : Decor.BY[key].name;
  function invite(S) {
    if (S.dawn.invited) return;
    const earned = wishes.filter(([id,,,,k]) => achieved(S,id) && themes[k]).map((q)=>q[4]);
    if (!earned.length) return;
    const k = earned[(S.total || 0) % earned.length];
    S.dawn.invited = k;
    return k;
  }
  function favourite(S, c) {
    const s = current(S), t = styleOf(c), list = s.pieces.filter((q) => q.theme === t);
    if (!list.length) return null;
    const chair = Room.SEAT[c.tb];
    return list.find(({p})=>p.s === '@' + chair?.t)?.p || list[c.id % list.length].p;
  }
  function position(p) {
    if (Fittings.on(p)) {
      const at = Fittings.spotOf(p, [...Room.now.T, ...Room.now.decor], Room);
      if (at) return at;
    }
    if (Room.onWall(p)) {
      const g = new THREE.Object3D();
      Room.place(g,p);
      return g.position.toArray();
    }
    return [p.x, 0, p.z];
  }
  function seating(s, free, c) {
    const style = styleOf(c);
    const places = current(s).pieces.filter((q) => q.theme === style).map(({p}) => ({p, at:position(p)}));
    if (!places.length || free.length < 2) return c.tb;
    let top = 0, pick = c.tb;
    for (const index of free) {
      const seat = Room.SEAT[index];
      for (const {p, at} of places) {
        const d = Math.hypot(at[0] + Room.OX - seat.tx, at[2] - seat.tz);
        const weight = p.s === '@' + seat.t ? 5 : Math.max(0, 3-d);
        if (weight > top) top = weight, pick = index;
      }
    }
    return pick;
  }
  function bonus(c) {
    return c.favourite && c.visit >= 0.5 ? Math.min(18, Math.max(2, Math.round(c.pay * (c.specialVisit ? 0.16 : 0.08)))) : 0;
  }
  function describe(S,d) {
    if (!valid(d)) return '';
    const f = effects(d), s = current(S);
    if (s.kinds.has(f.group)) return themes[f.theme].title + ' · Already counted';
    const more = read(S,[...S.decor,{id:d.id}]);
    const delta = [more.comfort>s.comfort ? '+'+(more.comfort-s.comfort)+'s longer to serve' : '',more.atmosphere>s.atmosphere ? 'Meals earn '+(more.atmosphere-s.atmosphere)+'% more' : ''].filter(Boolean);
    return themes[f.theme].title + ' · ' + (delta.join(' · ') || 'Guest favourite');
  }
  return { gifts, themes, wishes, read, current, ready, complete, achieved, reward, invite, favourite, position, seating, bonus, describe, theme };
})();
