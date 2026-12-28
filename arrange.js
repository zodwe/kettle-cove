// Decorating a café. The game still owns purchases and money. Only furniture
// positions, the worktop and its paint are in this undo history.
const Arrange = (() => {
  const $ = (id) => document.getElementById(id);
  const paths = {
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    undo: 'M10 4 4 10l6 6M5 10h10a5 5 0 0 1 0 10h-2',
    redo: 'M14 4l6 6-6 6m5-6H9a5 5 0 0 0 0 10h2',
    paint: 'M4 3h13v6H4zM17 6h3v6h-9v3m-2 0h4v6H9z',
    turn: 'M4 10a8 8 0 1 1 1 7M3 4v7h7',
    angle: 'M3 20h18M3 20 18 5M14 20a11 11 0 0 0-3-8',
    grid: 'M4 4h16v16H4zM4 12h16M12 4v16',
    step: 'M3 17h18M6 13v8m6-11v11m6-8v8M4 5h16',
    reset: 'M4 4l16 16M20 4 4 20',
    restore: 'M4 9a9 9 0 1 1 0 6M3 3v7h7M12 7v5l3 2',
    swap: 'M3 7h17l-4-4M21 17H4l4 4',
    nudge: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
    box: 'M3 5h18v5H3zM5 10v10h14V10m-9 4h4',
    copy: 'M9 9h11v12H9zM5 15H3V3h11v2',
    left: 'M21 12H3m7-7-7 7 7 7',
    right: 'M3 12h18m-7-7 7 7-7 7',
    up: 'M12 21V3m-7 7 7-7 7 7',
    down: 'M12 3v18m-7-7 7 7 7-7',
    find: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    more: 'M12 4v16M4 12h16',
    options: 'M4 12h1M11.5 12h1M19 12h1',
    check: 'M4 12l5 5L20 6',
  };
  const icon = (key) => '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[key] + '"/></svg>';
  const button = (key, word, glyph = key, text = true, hint = word) => '<button data-plan="' + key + '" aria-label="' + hint + '" title="' + hint + '">' + icon(glyph) + (text ? '<span>' + word + '</span>' : '') + '</button>';
  const keyOf = (p) => !p ? '' : p.id || '@' + p.table;
  const nameOf = (p) => p.id ? Decor.BY[p.id].name : (p.n > 1 ? 'Table for ' + p.n : 'Round table') + ' · ' + (p.table + 1);
  const precision = ['Snap', 'Fine', 'Free'];
  const delta = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

  function create(G, H) {
    const room = G.room, home = !!room.home;
    let list = [], index = -1, original, restoring = false, trouble = null,
      stock = '', showGrid = false, step = 0, mode = '', last = '', lastNote = '',
      palette = '', chosen = '', lastActions = '', draw = [], group = null, filter = 'all', collapsed = false;
    const basis = () => Room.parts.map((p) => ({ id: keyOf(p), ...Fittings.spot(p) }));
    const snapshot = () => JSON.stringify({ p: basis(), bar: G.bar.list, tint: G.bar.tint });
    function record() {
      if (restoring) return;
      const q = snapshot();
      if (q === list[index]) return;
      list.length = ++index;
      list.push(q);
      if (list.length > 64) list.shift(), index--;
      if (original === undefined) original = q;
    }
    function restore(s) {
      const data = JSON.parse(s);
      restoring = true;
      const before = keyOf(H.selected()), appliance = G.bar.list[H.slot()];
      for (const p of [...H.things()]) if (Room.parts.includes(p) && !data.p.some((q) => q.id === p.id)) H.remove(p);
      for (const { id, ...where } of data.p) {
        const p = Room.parts.find((o) => id === keyOf(o)) || (id[0] !== '@' && H.add(id, where));
        if (p) {
          delete p.land;
          delete p.pop;
          p.hover = null;
          p.g.scale.setScalar(1);
          delete p.s;
          delete p.i;
          Object.assign(p, where);
        }
      }
      // Restoring a stored piece puts it back in the same selection and save order.
      const order = new Map(data.p.map((o, i) => [o.id, i]));
      Room.parts.sort((a, b) => order.get(keyOf(a)) - order.get(keyOf(b)));
      G.bar.list.splice(0, G.bar.list.length, ...data.bar);
      for (const k in G.bar.tint) if (!(k in data.tint)) delete G.bar.tint[k];
      Object.assign(G.bar.tint, data.tint);
      for(const p of Room.parts)Decor.finish(p,G.bar.tint);
      Room.kits(G.bar.list, G.bar.tint);
      mode = '';
      H.select(Room.parts.find((p) => keyOf(p) === before) || null);
      if (appliance) H.reselectKit(appliance);
      H.keep();
      G.bar.save();
      restoring = false;
      last = '';
    }
    function fresh() {
      if (!Room.parts.length) return;
      // Some purchases rebuild the room. An extra table or a change to
      // kitchen capacity is a new layout. Never undo the purchase itself.
      const inventory = G.bar.list.filter(Boolean).concat(G.bar.spare().map((q) => q.id)).sort().join();
      const prev = index < 0 ? null : JSON.parse(list[index]);
      if (prev && (prev.p.filter((p) => p.id[0] === '@').length !== H.tables().length || prev.bar.length !== G.bar.list.length || stock !== inventory)) {
        index = -1;
        list = [];
        original = undefined;
      }
      stock = inventory;
      trouble = null;
      record();
      last = lastActions = '';
    }
    function trial(p) {
      return Room.issue(p, Room.parts);
    }
    function validate(sel) {
      const parts = Room.parts;
      let bad = sel && trial(sel);
      if (!bad) for (const p of parts) if ((bad = trial(p))) break;
      if (bad) return bad;
      const T = H.tables(), L = H.things();
      Room.stand(T, L);
      if (Room.open()) return null;
      const cut = Room.cut()[0];
      if (cut == null) return { p: sel, reason: 'Leave room to reach the bin' };
      if (cut < 4) return { p: sel, reason: 'Leave a way around the counter' };
      const i = cut - 4, s = Room.SEAT[i], table = T[s.t];
      return { p: sel || table, other: table, b: [s.x - Room.OX, s.z, 0.43, 0.43, 0.43], reason: 'Leave room to reach this seat' };
    }
    // Keep an unfinished arrangement on the floor so another piece can be
    // moved. Save only layouts that can actually serve guests.
    function accept(p) {
      trouble = validate(p);
      record();
      return !trouble;
    }
    function focus() {
      if (!trouble) return true;
      const p = trouble.p || trouble.other;
      if (p && Room.parts.includes(p)) H.select(p, true);
      Sound.play('no');
      return false;
    }
    // Search around the release point, never around the old position. Check
    // room geometry before building the more expensive walking grid.
    function landing(p) {
      const B = Room.base, rest = Room.parts.filter(o => o !== p);
      const scale = step ? 20 : 4, wall = Room.onWall(p);
      const half = B.w / 2, depth = B.far || B.d;
      const side = r => r === 1 ? -half : half;
      const x = wall && p.r ? side(p.r) : p.x, z = p.z;
      const choices = [];
      const add = (u, v, r = p.r || 0) => {
        const dx = (wall && r ? side(r) : u) - x, dz = v - z;
        choices.push({ d: dx * dx + dz * dz, x: u, z: v, r });
      };
      if (wall) {
        for (const r of new Set([p.r, 0, 1, 3])) {
          if (r) for (let j = 0; j <= B.d * scale; j++) add(0, j / scale, r);
          else for (let i = -Math.floor(half * scale); i <= half * scale; i++) add(i / scale, 0, r);
        }
      }
      const q = { ...p };
      const test = c => {
        q.x = c.x; q.z = c.z; q.r = c.r;
        return Room.fits(q, rest) && H.clear(q, p);
      };
      // Expanding disks keep fine mode local, even on the largest terrace.
      for (let inner = -1, radius = 0.5; ; inner = radius, radius *= 2) {
        if (!wall) {
          if (p.id && B.step && Decor.BY[p.id].mat) {
            const d = Math.hypot(x, B.d + Room.STEP - z);
            if (d > inner && d <= radius) add(0, B.d + Room.STEP, 0);
          }
          const left = Math.ceil(Math.max(-half, x - radius) * scale);
          const right = Math.min(half, x + radius) * scale;
          for (let j = Math.ceil(Math.max(0, z-radius)*scale); j <= Math.min(depth,z+radius)*scale; j++)
            for (let i = left; i <= right; i++) {
              const d = (i/scale-x)**2 + (j/scale-z)**2;
              if (d <= radius*radius && (inner < 0 || d > inner*inner)) add(i/scale, j/scale);
            }
        }
        choices.sort((a,b) => a.d - b.d);
        for (const c of choices) {
          if (!test(c)) continue;
          if (step !== 2 || Room.onStep(q)) return Fittings.spot(q);
          // Free placement keeps hundredths on the final approach.
          choices.length = 0;
          for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
            if (wall && (c.r ? i : j)) continue;
            add(+(c.x+i/100).toFixed(2), +(c.z+j/100).toFixed(2), c.r);
          }
          const fine = choices.sort((a,b) => a.d-b.d).find(test);
          return Fittings.spot(fine || c);
        }
        if (wall || radius >= Math.hypot(B.w, depth + 1)) return null;
        choices.length = 0;
      }
    }
    function fit() {
      if (!trouble) return;
      const p = trouble.p || trouble.other;
      if (!p) return;
      const q = Room.nearest(p, Room.parts.filter((o) => o !== p), Room.base, (o) => H.clear(o, p));
      if (!q) {
        H.keep();
        return G.toast('Try moving a nearby piece first', 'icon:sofa');
      }
      Object.assign(p, Fittings.spot(q));
      H.select(p, true);
      H.settle(p);
    }
    const otherCopy = (p) => p.id && Decor.BY[p.id]?.n && H.boxed().find((d) => d.n && d.name === Decor.BY[p.id].name);
    function swapWith(q) {
      const p = H.selected();
      if (!p || mode !== 'swap') return false;
      mode = '';
      if (p === q) return true;
      if (!q || !Room.solidOn(p) || !Room.solidOn(q)) {
        G.toast('Choose another piece of furniture', 'icon:sofa');
        return true;
      }
      [p.x, q.x] = [q.x, p.x];
      [p.z, q.z] = [q.z, p.z];
      H.settle(p);
      return true;
    }
    // Explicit group move. Keep table identities (and their ornaments) and
    // validate the complete group rather than four impossible intermediate drops.
    const four = () => H.tables().filter(t => t.n === 1 && t.z < Room.base.d);
    function squareFour(p) {
      const group = four().sort((a,b) => a.z-b.z || a.x-b.x);
      if (group.length !== 4 || !group.includes(p)) return;
      const byX = (a,b) => a.x-b.x;
      const order = [...group.slice(0,2).sort(byX), ...group.slice(2).sort(byX)];
      const old = order.map(({x,z,r}) => ({x,z,r}));
      const cx = old.reduce((a,t)=>a+t.x,0)/4, cz = old.reduce((a,t)=>a+t.z,0)/4;
      const candidates = [];
      for (let i=-6;i<=6;i++) for (let j=-6;j<=6;j++) {
        const x = (Math.round(cx*4)+i)/4, z = (Math.round(cz*4)+j)/4;
        for (const sideways of [false,true]) candidates.push({x,z,sideways,
          cost:(x-cx)**2+(z-cz)**2+(sideways ? 0.35 : 0)});
      }
      let checks = 0;
      for (const {x,z,sideways} of candidates.sort((a,b)=>a.cost-b.cost)) {
        order.forEach((t,i)=>Object.assign(t,{x:x+(i%2 ? .75 : -.75), z:z+(i<2 ? -.75 : .75),
          r:sideways ? (i%2 ? 3 : 1) : (i<2 ? 0 : 2)}));
        if (order.some(trial)) continue;
        if (!validate(p)) return H.keep();
        if (++checks >= 48) break;
      }
      order.forEach((t,i)=>Object.assign(t,old[i]));
      Room.stand(Room.now.T, Room.now.bin ? [...Room.now.decor, Room.now.bin] : Room.now.decor);
      Room.open();
      G.toast('Make space around the four tables first', 'icon:sofa');
    }
    function nudge(p, d) {
      const [dx, dz] = delta[d], amount = step === 2 ? 0.02 : 0.05;
      if (Room.onWall(p)) {
        if (p.r) p.z += (dz || dx) * amount;
        else p.x += (dx || dz) * amount;
      } else {
        p.x += dx * amount;
        p.z += dz * amount;
      }
      p.x = +clamp(p.x, -Room.w / 2, Room.w / 2).toFixed(3);
      p.z = +clamp(p.z, p.id === 'wastebin' ? .4 - Room.BACK : 0, Math.max(Room.d + 0.7, Room.far || 0)).toFixed(3);
      H.keep();
    }
    const snap = (v) => {
      const scale = [4, 20, 100][step];
      return Math.round(v * scale) / scale;
    };

    // The floor outlines follow the collision pieces, even when a neighbour,
    // not the object in hand, is blocking a chair.
    function tint(shapes, colour, alpha) {
      for (const [x, z, w, d, r] of shapes) {
        const circle = r && r >= Math.min(w, d) - 0.005 && Math.abs(w - d) < 0.01;
        let o = draw.find((q) => !q.visible && !!q.userData.round === !!circle);
        if (!o) {
          o = new THREE.Mesh(circle ? new THREE.CircleGeometry(0.5, 32) : new THREE.PlaneGeometry(1, 1),
            new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }));
          o.userData.round = !!circle;
          o.rotation.x = -Math.PI / 2;
          o.renderOrder = 4;
          Room.group.add(o);
          draw.push(o);
        }
        o.visible = true;
        o.scale.set(w * 2 + 0.08, d * 2 + 0.08, 1);
        o.position.set(x, 0.065, z);
        o.material.color.set(colour);
        o.material.opacity = alpha;
      }
    }
    function outlines(p, problem, moving) {
      if (Room.group !== group) group = Room.group, draw = [];
      for (const m of draw) m.visible = false;
      if (p && !Room.onWall(p) && !Fittings.on(p)) tint(Room.shapes(p), problem ? '#ff9771' : moving ? '#6ee2ac' : '#ffda74', 0.58);
      if (problem?.b) tint([problem.b], '#f7454e', 0.8);
      if (problem?.a) tint([problem.a], '#ff4d45', 0.6);
    }
    // The box, the shop and the café book share one small drawer. Opening
    // a shop preview never moves anything or spends money.
    const pane = document.createElement('section');
    pane.id = 'arrange';
    pane.innerHTML = '<div class="editTop" role="group" aria-label="Layout controls">' +
      button('undo', 'Undo') + button('redo', 'Redo') + button('step', 'Snap', 'step', true, 'Change snap spacing') +
      button('grid', 'Grid') + button('reset', 'Reset', 'restore', true, 'Restore the starting layout') +
      button('book', 'Book', 'book', true, 'Café book and rewards') +
      '</div><div class="editNote" hidden><span role="status"></span><button data-plan="fit">Find space</button></div>' +
      '<section class="pieceList" role="dialog" aria-label="Café furniture" hidden>' +
      '<header><input type="search" autocomplete="off" placeholder="Find furniture" aria-label="Search by name or style">' +
      '<strong></strong>' + button('close', 'Close', 'reset', false) + '</header><nav>' +
      '<button data-plan="all">Owned</button><button data-plan="used">Placed</button><button data-plan="stored">In box</button><button data-plan="shop">Shop</button></nav><div></div></section>';
    const pin = document.createElement('i');
    pin.className = 'spotMark';
    pin.setAttribute('aria-hidden', 'true');
    pin.hidden = true;
    pane.append(pin);
    $('tray').before(pane);
    const note = pane.querySelector('.editNote'), drawer = pane.querySelector('.pieceList'),
      search = drawer.querySelector('input'), top = pane.querySelector('.editTop'), inner = drawer.querySelector('div');
    let limit = 12, backAt = 0, lesson = G.guidedPiece;
    if (home) {
      top.remove();
      drawer.setAttribute('aria-label', 'Home furniture');
      drawer.querySelector('nav').innerHTML = '<button data-plan="shop">Shop</button><button data-plan="stored">In box</button>' +
        '<button data-plan="used">At home</button><button data-plan="cafe">In café</button>';
    }
    function heading(title) {
      drawer.classList.toggle('detail', !!title);
      drawer.querySelector('strong').textContent = title;
      inner.scrollTop = 0;
    }
    const fmt = (n) => +n.toFixed(2);
    const space = (d) => {
      if (d.on === 'shelf') return home ? 'Shelf, mantel or table' : 'Table or shelf';
      if (!d.w || !d.d) return d.on === 'wall' ? 'Wall' : 'Floor';
      if (d.on === 'wall') return 'Wall · ' + fmt(d.w) + ' wide';
      return (d.on === 'rug' ? 'Rug' : 'Floor') + ' · ' + fmt(d.w) + ' × ' + fmt(d.d);
    };
    function wishList() {
      heading('The café book');
      const S = G.book(), s = GuestBook.current(S), fresh = GuestBook.ready(S);
      const count = GuestBook.wishes.filter(([id]) => GuestBook.achieved(S,id)).length;
      const mood = '<section class="comfort"><b>Patience +' + s.comfort + 's</b><b>Meals +' + s.atmosphere + '%</b></section>';
      inner.innerHTML = mood + '<p>Mix styles for better tips. One large feature adds 10% to meals. A different second one adds 5%. Copies count once.</p>' +
        '<h3>Little wishes · ' + count + ' of ' + GuestBook.wishes.length + '</h3>' +
        (trouble ? '<p>Finish your layout to update this page.</p>' : '') +
        [...GuestBook.wishes].sort(([a],[b]) => +GuestBook.achieved(S,a) - GuestBook.achieved(S,b)).map(([id,title,how,,prize]) => {
          const done = GuestBook.achieved(S,id), next = !trouble && fresh.some((q) => q[0] === id);
          return '<article class="' + (done ? 'fulfilled' : next ? 'almost' : '') + '"><span>' +
            (GuestBook.themes[prize] ? '<i data-guest="' + prize + '"></i>' : '<i data-i="decor:' + prize + ':53"></i>') +
            '</span><section><b>' + title + '</b><br>' + how + '<br><small>' +
            (done ? '✓ ' : next ? 'Tap Done · ' : '') + GuestBook.reward(prize) + '</small></section></article>';
        }).join('');
      inner.querySelectorAll('[data-guest]').forEach((e) => e.replaceWith(G.portrait(GuestBook.themes[e.dataset.guest].look)));
      G.icons(inner);
    }
    // Home orders never use the town shop's automatic café placement.
    // A preview is read-only, including when a shelf already holds trinkets.
    function moving(d, S) {
      const before = GuestBook.current(S),
        after = GuestBook.read(S,S.decor.filter(p => p.id !== d.id && p.s !== d.id));
      const delta = [
        before.comfort !== after.comfort && 'Guest patience +' + before.comfort + 's → +' + after.comfort + 's',
        before.atmosphere !== after.atmosphere && 'Meal bonus +' + before.atmosphere + '% → +' + after.atmosphere + '%'
      ].filter(Boolean);
      return delta.join('<br>') || 'Your café bonuses stay the same.';
    }
    // A spare should never look like a new unlock. Tell the owner where
    // theirs went and let them use it without buying the matching piece.
    const firstSpot = (d, S) => S.nest.put.some(p => p.id === d.copyOf) ? 'at home' :
      S.decor.some(p => p.id === d.copyOf) ? 'in the café' : 'in your box';
    const previewBack = (d, canPlace) => canPlace && d.copyOf && H.boxed().some(o => o.id === d.copyOf) ?
      '<button data-piece="' + d.copyOf + '">Place mine</button>' : '<button data-plan="back">Back</button>';
    function homePreview(d, S, move) {
      const fits = H.fitsHome(d.id), count = move && G.onShelf(d.id).length,
        other = d.kind && room.parts.find(p => Decor.BY[p.id]?.kind === d.kind),
        hint = !fits ? count ? 'The shelf and its ornaments will go into your box.' :
          d.on === 'shelf' ? 'No free spot. Add a shelf or clear a space first.' : 'No space at home yet. You can keep this in your box.' :
          count ? (count === 1 ? 'One ornament goes' : count + ' ornaments go') + ' into your box.' :
          other ? Decor.BY[other.id].name + ' goes into your box.' :
          !move && d.id === 'tree' ? 'Changes with the seasons.' :
          !move && d.copyOf ? 'You have one ' + firstSpot(d, S) + '.' :
          d.on === 'shelf' ? 'Tap Next to try a different spot.' :
          d.mat ? 'By the front door.' : d.on === 'wall' ? 'On a free wall.' : '',
        enough = move || G.canPay(d.cost);
      heading(move ? 'In your café' : d.copyOf ? 'A second one?' : 'For your home');
      inner.innerHTML = '<article class="sample"><i data-i="decor:' + d.id + ':96"></i><section><b>' + Decor.shopName(d,S.season) + '</b><br>' +
        space(d) + (hint ? '<br><small>' + hint + '</small>' : '') +
        '</section></article><p>' + (move ? moving(d, S) : G.balance(d.cost)) +
        '</p><footer>' + previewBack(d, fits && !move) + '<button class="order" ' + (fits ? '' : 'data-packed ') +
        (move ? 'data-bring="' + d.id + '">' + (fits ? 'Bring home' : 'Move to box') : 'data-order="' + d.id + '"' +
        (enough ? '' : ' disabled') + (fits ? '>Buy &amp; place ' : '>Buy for box ') + G.priceTag(d.cost)) + '</button></footer>';
      G.icons(inner);
    }
    function preview(id) {
      const d = Decor.BY[id], S = G.book(), bought = S.things[id];
      if (home) return homePreview(d, S, filter === 'cafe');
      heading(bought ? 'In your box' : d.copyOf ? 'A second one?' : 'Shop preview');
      const buy = bought ? '<button class="order" data-piece="' + id + '">Place in café</button>' :
        '<button class="order" data-order="' + id + '"' + (!G.canPay(d.cost) || trouble ? ' disabled' : '') + '>Buy ' + G.priceTag(d.cost) + '</button>';
      inner.innerHTML = '<article class="sample"><i data-i="decor:' + id + ':96"></i>' +
        '<section><b>' + Decor.shopName(d,S.season) + '</b><br>' + space(d) + '<br><small>' +
        (d.id === 'tree' ? 'Changes with the seasons.<br>' : '') +
        (d.copyOf && !bought ? 'You have one ' + firstSpot(d,S) + '.<br>' : '') + GuestBook.describe(S,d) + '</small>' +
        (d.charm ? '<br>+' + Math.round(d.charm * 100) + '% coins for owning it' : '') +
        '</section></article><p>' + (bought ? 'Ready to place' : trouble ? 'Give guests a clear path before buying.' :
          G.balance(d.cost)) + '</p>' +
        '<footer>' + previewBack(d, !bought && !trouble) + buy + '</footer>';
      G.icons(inner);
    }
    function catalog() {
      heading('');
      const term = search.value.trim().toLowerCase(), shop = filter === 'shop', S = G.book();
      const cafe = home && filter === 'cafe';
      if (home) drawer.querySelector('[data-plan=cafe]').hidden = !G.inCafe().length;
      const shown = (shop ? G.catalogue().map((d) => ({ k: d.id, name: Decor.shopName(d,S.season) })) :
        cafe ? G.inCafe().map(p => ({ k: p.id, name: nameOf(p) })) :
        room.parts.map((p) => ({ k: keyOf(p), name: nameOf(p), placed: true, p }))
          .concat(H.boxed().map((d) => ({ k: d.id, name: d.name }))))
        .filter(({k,name,placed}) => {
          if (!shop && !cafe && filter !== 'all' && !!placed !== (filter === 'used')) return false;
          const d = Decor.BY[k];
          return !term || (name + (k === 'tree' ? ' christmas winter seasonal season tree' : '') + (d ? ' ' + space(d) + ' ' + (d.collection || '') + ' ' + (home ? '' : GuestBook.themes[GuestBook.theme(d)].title) : '')).toLowerCase().includes(term);
        });
      drawer.querySelectorAll('nav button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plan === filter)));
      search.placeholder = shop ? 'Search the shop' : 'Find my furniture';
      inner.innerHTML = (shop && !term ? '<button class="shopLink" data-plan="town">Wallpaper and floors ' + icon('right') + '</button>' : '') +
        (shown.length ? shown.slice(0, shop ? limit : undefined).map(({ k, name, placed, p }) => {
          const d = Decor.BY[k], info = shop && k === 'tree' ? 'Changes with the seasons' : shop && d?.copyOf ? 'You have one ' + firstSpot(d, S) : d ? (placed || home ? space(d) : GuestBook.describe(S,d) || space(d)) : p.n > 1 ? 'Turn 90°' : 'Turn 45° or 90°';
          const hint = shop ? G.priceTag(d.cost) : cafe ? 'Move…' : placed ? 'Select' : 'Place';
          // The pet corner is assembled by the house. It has no standalone decor model.
          const picture = k === 'hpet' ? (S.care.bed ? 'care:' + S.care.bed : 'pet:' + S.pet) :
            k === 'wastebin' ? 'icon:bin' : d ? 'decor:' + k : G.seatArt(p.n);
          return '<button data-' + (shop || cafe ? 'preview' : 'piece') + '="' + k + '"><i data-i="' + picture +
            ':42"></i><span>' + name + '<small>' + info + '</small></span><small>' + hint + '</small></button>';
        }).join('') : '<p>' + (term ? 'No matches here' : shop ? 'New pieces arrive as you level up' : 'Nothing here yet') + '</p>') +
        (shop && shown.length > limit ? '<button class="shopLink" data-plan="next">Show more</button>' : '');
      G.icons(inner);
    }
    search.oninput = () => { limit = 12; catalog(); };
    const close = () => { search.blur(); drawer.hidden = true; };
    function browse(tab) {
      search.value = '';
      filter = tab;
      limit = 12;
      drawer.hidden = false;
      if (tab === 'book') wishList();
      else catalog();
    }
    const action = (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled || H.busy()) return;
      const k = b.dataset.plan, id = b.dataset.piece, p = H.selected();
      if (b.dataset.preview) {
        backAt = inner.scrollTop;
        search.blur();
        preview(b.dataset.preview);
        return;
      }
      if (home && (b.dataset.order || b.dataset.bring)) {
        const piece = b.dataset.order || b.dataset.bring;
        if (!(b.dataset.order ? G.order(piece) : G.bringHome(piece))) return;
        close();
        if ('packed' in b.dataset) {
          H.select(null);
          $('tray').querySelector('[data-get="' + piece + '"]')?.scrollIntoView({block:'nearest',inline:'center'});
          G.toast(Decor.BY[piece].name + ' is in your box.', 'decor:' + piece);
        } else H.take(piece);
        return;
      }
      if (b.dataset.order) {
        if (!trouble && G.order(b.dataset.order)) preview(b.dataset.order);
        return;
      }
      if (id) {
        close();
        const item = room.parts.find((o) => keyOf(o) === id);
        if (item) H.select(item, true);
        else if (H.boxed().some((q) => q.id === id)) H.take(id);
        return;
      }
      if (!k) return;
      if (k === 'tools') {
        lesson = '';
        lastActions = '';
        toolRow(p);
      } else if (k === 'find') browse('shop');
      else if (k === 'book') browse(k);
      else if (k === 'close') close();
      else if (k === 'town') { close(); if (home || focus()) G.more(); }
      else if (k === 'back') { catalog(); inner.scrollTop = backAt; }
      else if (k === 'next') { const y = inner.scrollTop; limit += 12; catalog(); inner.scrollTop = y; }
      else if (['all', 'used', 'stored', 'shop', 'cafe'].includes(k)) filter = k, limit = 12, catalog();
      else if (k === 'undo' && index > 0) restore(list[--index]);
      else if (k === 'redo' && index + 1 < list.length) restore(list[++index]);
      else if (k === 'reset' && original) {
        restore(original);
        H.select(null);
        record();
        G.toast('Layout restored. You can undo this.', 'icon:sofa', 1.8);
      } else if (k === 'step') {
        step = (step + 1) % 3;
        G.toast(['Snaps to a quarter square', 'Fine steps for tight spaces', 'Slide freely'][step], 'icon:sofa', 1.3);
      } else if (k === 'grid') showGrid = !showGrid;
      else if(k==='fabric'&&p)H.fabric(p);
      else if (k === 'fit') fit();
      else if (k === 'fold') collapsed = !collapsed;
      else if (k === 'clear') H.select(null);
      else if (H.slot() >= 0 && k === 'paint') palette=palette?'':G.bar.list[H.slot()];
      else if (H.slot() >= 0 && k?.startsWith('dye-')) H.paint(k.slice(4));
      else if (H.slot() >= 0 && k === 'stow') H.stow();
      else if (k === 'earlier' || k === 'later') H.shiftKit(k === 'earlier' ? -1 : 1);
      else if (p) {
        if (k === 'spot') {
          const spots = Fittings.places(Room.parts, Room, p), at = spots.findIndex((q) => p.s === q.s && p.i === q.i);
          if (spots.length < 2) return G.toast('Add a shelf or clear another spot', 'decor:' + p.id);
          const next = spots[(at + 1) % spots.length];
          p.s = next.s;
          p.i = next.i;
          H.settle(p);
          H.select(p, true);
        } else if (k === 'turn') H.turn();
        else if (k === 'square') squareFour(p);
        else if (k === 'angle' && !p.id && p.n === 1) H.turn(0.5);
        else if (k === 'box') H.box();
        else if (k === 'copy') {
          const other = otherCopy(p);
          if (other) H.take(other.id);
        } else if (k === 'nudge' || k === 'swap') mode = mode === k ? '' : k;
        else if (delta[k]) nudge(p, k);
      }
      last = '';
    };
    pane.addEventListener('click', action);
    $('tray').addEventListener('click', action);
    function controls() {
      const e = $('tray');
      if (e.querySelector('.pickTools')) return;
      e.insertAdjacentHTML('afterbegin', '<section class="pickTools" hidden></section><section class="boxTools">' +
        button('find', 'Shop', 'find', true, 'Shop and owned furniture') + button('fold', 'Hide', 'down', true, 'Hide or show the box') + '</section>');
      e.classList.add('planning');
      last = lastActions = '';
    }
    function toolRow(p) {
      const e = $('tray'), tools = e.querySelector('.pickTools');
      if (!tools) return;
      const slot = H.slot(), unit = G.bar.list[slot];
      if (palette !== unit) palette='';
      const signature = [palette,keyOf(p), mode, collapsed, p?.r, p?.s, index, slot, unit, unit && G.bar.tint[unit]].join('|');
      if (signature === lastActions) return;
      lastActions = signature;
      tools.hidden = !p && !unit;
      pane.classList.toggle('appliance', !!unit);
      e.classList.toggle('picking', !!p || !!unit);
      e.classList.toggle('folded', collapsed && !p && !unit);
      const fold = e.querySelector('[data-plan=fold]');
      fold.innerHTML = icon(collapsed ? 'up' : 'down') + '<span>' + (collapsed ? 'Box' : 'Hide') + '</span>';
      // A new table or the free fern starts with just the actions needed
      // to place it. The rest of the same editor is a single tap away.
      const quick = !!p && lesson === keyOf(p);
      pane.classList.toggle('quick', quick);
      e.classList.toggle('quick', quick);
      if (unit) {
        const tint = G.bar.tint[unit], name = UPGRADES.find(u => u.id === unit)?.name || G.bar.word(unit);
        tools.innerHTML = '<header><i data-i="kit:' + unit + (tint ? '.' + tint : '') + ':40"></i><span>' + name + '</span>' +
          button('clear', 'Back to the box', 'reset', false) + '</header><section>' +
          button('earlier', 'Left', 'left', true, 'Move one place left') +
          button('later', 'Right', 'right', true, 'Move one place right') +
          button('paint', 'Paint') + button('stow', 'Store', 'box') + '</section>';
        tools.querySelector('[data-plan=earlier]').disabled = slot === 0;
        tools.querySelector('[data-plan=later]').disabled = slot >= Room.BENCH.n - 1;
        if(palette){
          const row=tools.querySelector('section');row.className='colours';
          row.innerHTML=Object.entries(Kitchen.COLOURS).map(([k,c])=>`<button data-plan="dye-${k}" aria-label="${k}" aria-pressed="${(tint||Kitchen.FIRST[Kitchen.BY[unit].kit])===k}"><i style="background:${c}"></i></button>`).join('')+'<button data-plan="paint">Back</button>';
        }
        G.icons(tools);
        return;
      }
      if (!p) return;
      if (quick) {
        const older = index > 0 ? button('undo', 'Undo') : '';
        tools.innerHTML = '<section>' + button('turn', 'Turn') + older +
          button('tools', 'More', 'options', true, 'More layout tools') + '</section>';
        return;
      }
      const small = Fittings.on(p), wall = Room.onWall(p), [,,w,d] = Room.foot(p),
        info = small ? Fittings.tableTop(p) ? 'Table ' + (+p.s.slice(1) + 1) : 'Shelf' : wall ? 'Wall · ' + fmt(Decor.BY[p.id].w) : fmt(w * 2) + ' × ' + fmt(d * 2),
        buttons = [];
      if (mode === 'nudge') {
        for (const k of (wall ? p.r ? ['up', 'down'] : ['left', 'right'] : ['left', 'up', 'down', 'right'])) buttons.push(button(k, 'Move ' + k, k, false));
        buttons.push(button('nudge', 'Finish nudging', 'check', false));
      } else if (mode === 'swap') buttons.push('<span>Tap the other piece</span>', button('swap', 'Cancel', 'reset', false));
      else {
        if (small) buttons.push(button('spot', 'Next spot', 'right'));
        if (!small) buttons.push(button('turn', wall ? 'Next wall' : 'Turn', 'turn', true, wall ? 'Next wall with space' : 'Turn'), button('nudge', 'Nudge'));
        if (!p.id && p.n === 1) buttons.push(button('angle', '45°', 'angle', true, 'Turn the chair 45 degrees'));
        if (!p.id && p.n === 1 && p.z < Room.base.d && four().length === 4) buttons.push(button('square', 'Square', 'grid', true, 'Arrange four round tables in a square'));
        if(Decor.finishKey(p))buttons.push(button('fabric',(Decor.BY[p.id]?.copyOf||p.id)==='seapic'?'Photo':'Paint','paint'));
        if (Room.solidOn(p)) buttons.push(button('swap', 'Swap'));
        if (otherCopy(p)) buttons.push(button('copy', 'Copy'));
        if (p.id && p.id !== 'wastebin') buttons.push(button('box', 'Store'));
      }
      tools.innerHTML = '<header><span>' + nameOf(p) + '</span><small>' + info + '</small>' +
        button('clear', 'Back to the box', 'reset', false) + '</header><section>' + buttons.join('') + '</section>';
    }
    function update(p, h, slide) {
      controls();
      const holding = h?.far && !h.out, sel = H.selected(), active = keyOf(sel);
      if (!h && active !== chosen) chosen = active, mode = '';
      const problem = holding ? h.issue : h?.far ? null : trouble;
      const sig = [index, list.length, step, showGrid, !!h?.far, !!slide?.far, active].join(':');
      if (sig !== last) {
        last = sig;
        top.querySelector('[data-plan=book]').classList.toggle('pending', !trouble && GuestBook.ready(G.book()).length > 0);
        top.querySelector('[data-plan=undo]').disabled = index < 1;
        top.querySelector('[data-plan=redo]').disabled = index + 1 >= list.length;
        top.querySelector('[data-plan=reset]').disabled = list[index] === original;
        top.querySelector('[data-plan=step] span').textContent = precision[step];
        top.querySelector('[data-plan=grid]').setAttribute('aria-pressed', String(showGrid));
        top.classList.toggle('dragging', !!h?.far || !!slide?.far);
      }
      const message = holding && problem ? problem.reason + ' · Release to snap nearby' : h?.far && h.out ? h.p.id ? 'Release to store' : 'Release to put it back' : problem?.reason || '';
      const status = [message, holding, !!problem].join('|');
      if (status !== lastNote) {
        lastNote = status;
        note.hidden = !message;
        note.classList.toggle('warning', !!problem);
        note.querySelector('span').textContent = message;
        note.querySelector('button').hidden = !!holding || !problem || !problem.p;
      }
      // Changing the tray height during a drag would move the camera under the finger.
      if (!h && !slide) toolRow(sel);
      outlines(p, problem, holding);
      // A trinket can be smaller than a fingertip. Follow its actual shelf
      // position through camera moves, including switches with Next spot.
      const unit = !p && H.slot() >= 0 && !h && Room.units[H.slot()];
      if ((unit || (p && Fittings.on(p))) && drawer.hidden && !h?.out && !slide?.far) {
        const o = (unit || p).g.position;
        const [x, y, shown] = World.project(Room.OX + o.x, o.y + (unit ? 0.5 : 0.18), o.z);
        const pos = Math.round(x) + 'px ' + Math.round(y) + 'px';
        if (pos !== pin.style.translate) pin.style.translate = pos;
        if (pin.hidden !== (shown === false)) pin.hidden = shown === false;
      } else if (!pin.hidden) pin.hidden = true;
    }
    function destroy() {
      $('tray').removeEventListener('click', action);
      $('tray').classList.remove('picking', 'planning', 'folded', 'quick');
      pane.remove();
      for (const o of draw) {
        o.removeFromParent();
        o.geometry.dispose();
        o.material.dispose();
      }
      draw = [];
    }
    return { landing, accept, record, fresh, focus, browse, snap, update, destroy, swapWith, close, get browsing() { return !drawer.hidden; },
      get warning() { return trouble; }, get grid() { return showGrid; }, get precise() { return step > 0; },
      get undo() { return index > 0; }, get redo() { return index + 1 < list.length; },
      key(e) {
        if (!drawer.hidden) { if (e.key === 'Escape') close(); return true; }
        if (home) return false;
        if ((e.metaKey || e.ctrlKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
          e.preventDefault();
          const name = e.shiftKey || e.key.toLowerCase() === 'y' ? 'redo' : 'undo';
          top.querySelector('[data-plan=' + name + ']').click();
          return true;
        }
        return false;
      },
    };
  }
  return { create };
})();
