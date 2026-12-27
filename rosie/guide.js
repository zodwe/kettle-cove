// Teaching by pointing: a small hand and at most five words, one thing at a time, each thing once and never again.
// Nothing here stops the player. game.js hands over the steps; the first one that fits the moment is shown.
// A step: { id, when() -> it fits now, at() -> element, [x, y] on the screen or null, done() -> learned, text, mode, secs }
const Guide = (() => {
  const HAND =
    '<svg width="62" height="66" viewBox="0 0 62 66" fill="#fffdf6" stroke="#1f4657" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M22 8c0-7 10-7 10 0v18c3-3 8-2 9 1 4-2 7 0 8 3 4-1 7 1 7 5v9c0 11-7 18-18 18-9 0-14-4-18-11L8 37c-3-6 4-10 8-5l6 7z"/><path d="M41 28v8M49 31v6" fill="none" stroke-width="2.4"/><path d="M27 5.500v5" stroke="#ffb7a8" stroke-width="4"/></svg>';
  const ARROW = '<svg width="44" height="44" viewBox="0 0 44 44" fill="#ffd24d" stroke="#1f4657" stroke-width="3" stroke-linejoin="round"><path d="M8 4l32 18L8 40l5-18z"/></svg>';
  let keep = () => [], // what must stay readable: boxes on the screen
    flip = false, // the words go to the other side of the hand
    cede = 0, // seconds the hand stays away, because there is no room for it
    look = 0,
    veiled = () => false, // something lies over the place the hand would point at
    steps = [],
    seen = null,
    on = null,
    wait = 0,
    was = '',
    spent = {}, // how long each step has been on the screen, all its times together
    marked = null,
    e = null,
    x = 0,
    y = 0;
  function show(s, dt) {
    const a = s.at();
    if (!a || veiled(a)) return hide(), false;
    const W = innerWidth,
      H = innerHeight,
      r = a.getBoundingClientRect?.();
    if (r && !r.width) return hide(), false;
    // On a shop sheet the price and item name need the whole card.
    const mark = a.matches?.('#sheet .buy') ? a : null;
    if (marked !== mark) {
      unmark();
      marked = mark;
      marked?.classList.add('guidedBuy');
    }
    if (marked) {
      e.hidden = true;
      return true;
    }
    const X = r ? r.x + r.width / 2 : a[0],
      below = r && (s.over || r.bottom > H - 90), // near the bottom edge the hand points down from above, and where a button lies right under it (over)
      Y = r ? r.y + r.height * (below ? 0.12 : s.side ? 0.5 : 0.62) : a[1];
    // something out of sight: an arrow waits at the edge of the screen on that side
    const tx = Math.max(34, Math.min(W - 60, X)),
      short = H < 480 || (W > 700 && X > 260 && X < W - 160), // a phone on its side, a wide window: the middle is free from top to bottom
      ty = r ? Y : Math.max(H < 480 ? 24 : 118, Math.min(H - (short ? 110 : 190), Y)), // clear of the buttons down there
      k = e.hidden ? 1 : 1 - Math.exp(-14 * dt);
    const far = !r && (Math.abs(X - tx) > 30 || Math.abs(Y - ty) > 60);
    x += (tx - x) * k;
    y += (ty - y) * k;
    e.hidden = false;
    const text = typeof s.text === 'function' ? s.text() : s.text,
      mode = typeof s.mode === 'function' ? s.mode() : s.mode || 'tap',
      key = text + mode + far;
    if (key !== was) {
      was = key;
      e.className = far ? 'far' : mode;
      e.innerHTML = far ? `<u>${ARROW}</u><b></b>` : `<i></i>${HAND}<b></b>`;
      e.lastChild.textContent = text;
      e.lastChild.hidden = !text;
    }
    if (far) e.firstChild.style.rotate = Math.atan2(Y - ty, X - tx).toFixed(2) + 'rad';
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    // Point in from beside a dish. Leave the guest, cooker and player clear.
    // Use the other side only when the target moves well past the middle.
    const side = s.side && !far && !below && W >= 300;
    const high = side && y < 52;
    e.classList.toggle('high', !!high);
    e.classList.toggle('side', !!side);
    // If either side fits, keep the player's face clear while pointing at the used table.
    const gap = side && s.avoid && e.lastChild.offsetWidth + 32;
    const actor = gap && x >= gap && W - x >= gap && s.avoid();
    const left = actor && Math.abs(actor[1] - y) < 90 && Math.abs(actor[0] - x) > 14
      ? actor[0] > x : x > W / 2 + (e.classList.contains('fromLeft') ? -6 : 6);
    e.classList.toggle('fromLeft', !!side && left);
    const w = e.lastChild.offsetWidth / 2 + 8;
    const offset = side ? (left ? -1 : 1) * (w + 23) : 0;
    e.lastChild.style.left = Math.max(w - x, Math.min(W - w - x, offset)).toFixed(0) + 'px';
    const low = !side && (!!s.low || y < 210);
    const above = high ? -16 : side ? 2 : below ? 84 : far ? 30 : 46,
      under = high ? 64 : side ? 52 : 74;
    if ((look -= dt) <= 0) {
      look = 0.15;
      const R = keep();
      if (!R.length) flip = false;
      else {
        // the hand hangs under what it points at, or over it (down); its words above it, or below (low)
        const b = e.lastChild,
          cx = x + (parseFloat(b.style.left) || 0),
          hw = b.offsetWidth / 2,
          hh = b.offsetHeight,
          hits = (L, T, W, H) => R.some((q) => q.width && L < q.right && L + W > q.left && T < q.bottom && T + H > q.top),
          words = (down) => !b.hidden && hits(cx - hw, down ? y + under : y - above - hh, hw * 2, hh),
          hand = side ? hits(x + (left ? -88 : 36), y + (high ? 16 : 4), 52, 46) : hits(x - 24, below ? y - 62 : y - 4, 56, 62);
        if (!hand && !words(low !== flip)) cede = 0;
        else if (!hand && !below && !far && !words(low === flip)) flip = !flip;
        else cede = 0.5;
      }
    }
    if ((cede -= dt) > 0) return hide(), false;
    e.classList.toggle('low', low !== flip);
    e.classList.toggle('down', !!below);
    return true;
  }
  function unmark() {
    marked?.classList.remove('guidedBuy');
    marked = null;
  }
  function hide() {
    unmark();
    if (e) e.hidden = true;
  }
  return {
    init(list, el, over, clear) {
      steps = list;
      keep = clear || keep;
      veiled = over || veiled;
      e = el;
    },
    get on() {
      return on?.id;
    },
    tick(dt, done) {
      if (!e || done.all) return hide(); // old players have seen it all
      seen = done;
      wait -= dt;
      for (const s of steps)
        if (!seen[s.id] && s.done?.()) {
          seen[s.id] = 1;
          if (on === s) wait = 0.5; // a breath before the next thing
        }
      const s = wait > 0 ? null : steps.find((s) => !seen[s.id] && s.when());
      on = s || null;
      if (!s) return hide();
      if ((spent[s.id] || 0) > (s.secs || 1e9)) return hide(), void (seen[s.id] = 1);
      if (show(s, dt)) spent[s.id] = (spent[s.id] || 0) + dt;
    },
  };
})();
