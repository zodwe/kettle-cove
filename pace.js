/* Keeps the game smooth and cool: how often a frame is drawn, and how sharp. It only knows the time between frames,
   so it tries a step, looks whether that helped, and goes back when it did not. */
const Pace = (() => {
  // pixels per CSS pixel, step by step; the last two also draw fewer shadows and less far grass
  const SHARP = [2, 1.75, 1.5, 1.3, 1.15, 1, 0.85],
    LOW = 5, // from here on: small, seldom shadows
    KEY = 'kettle-cove-look',
    SOON = 10, // seconds of smooth frames before trying a sharper step
    N = 60, // refreshes looked at in one go
    ROUND = 1500, // ms: a slow phone is not made to wait for all of them
    FEW = 16, // but one or two late ones prove nothing
    LONG = 60000; // so long without a touch, ms: somebody is only looking, and 30 pictures a second will do
  const P = { level: 1, half: false, saver: false, thrift: false }; // half: 30 pictures a second; thrift: asked for on the settings page
  const gaps = new Float32Array(N), // between screen refreshes
    sorted = new Float32Array(N);
  let n = 0,
    took = 0, // ms, all of them together
    prev = 0, // last refresh
    drawn = 0, // last picture
    refresh = 1000 / 60, // how often this screen really refreshes, ms
    slow = 0,
    held = false, // the last wait was a very long one
    calm = 0, // seconds of smooth running
    wait = SOON,
    trial = null, // { from, was, up }: a step being tried
    settled = 0, // seconds in which stepping down is known not to help
    still = 90, // how long that is believed; longer every time it proves true
    restful = LOW - 1, // the sharpest step that keeps up at 30 pictures a second
    cool = 120, // seconds of rest before full speed is tried again; longer every time it was too much
    halfT = 0,
    touched = 0,
    idle = false;
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => (touched = performance.now()), { passive: true, capture: true });
  const top = () => {
    // the sharpest step worth having: one that this screen can show
    let i = 0;
    while (i < SHARP.length - 1 && SHARP[i + 1] >= (window.devicePixelRatio || 1)) i++;
    return i;
  };
  function use(l) {
    P.level = clamp(l, top(), SHARP.length - 1);
    World.quality(SHARP[P.level], P.level >= LOW);
    try {
      localStorage.setItem(KEY, P.level);
    } catch {}
  }
  // once a second or so: were the last frames on time?
  function judge() {
    const m = n;
    for (let i = 0; i < N; i++) sorted[i] = i < m ? gaps[i] : 1e9;
    sorted.sort();
    const quick = sorted[m >> 3];
    let sum = 0,
      k = 0;
    for (let i = 0; i < m * 0.9; i++) (sum += sorted[i]), k++; // the odd hiccup does not count
    const avg = sum / k,
      secs = (avg * m) / 1000;
    if (quick < refresh) refresh = Math.max(6.5, quick);
    if (settled > 0) settled -= secs;
    if (P.half && !P.saver && (halfT -= secs) < 0) {
      P.half = false; // cooled down? try full speed again
      return forget();
    }
    if (avg > (P.half ? 40 : Math.max(20.5, refresh * 1.2))) {
      calm = 0;
      if (trial?.up) {
        // the sharper step was too much: back, and wait longer before the next try
        use(P.level + 1);
        trial = null;
        wait = Math.min(300, wait * 2);
        return forget();
      }
      if ((++slow < 2 && avg < 100) || settled > 0) return again();
      slow = 0;
      const last = P.level === SHARP.length - 1;
      if (trial && (trial.steps > 2 || last) && avg > trial.was * 0.93) {
        // fuzzier and no quicker: the time goes elsewhere, or the phone itself holds the screen at 30 to save power
        if (quick > 29 && sorted[(m * 0.85) | 0] - quick < 5) refresh = quick;
        else if (avg > 26) rest();
        use(trial.from);
        trial = null;
        settled = still;
        still = Math.min(600, still * 2);
      } else if (!last) {
        trial ||= { from: P.level, was: avg, steps: 0 };
        trial.steps++;
        use(P.level + (avg > 45 ? 2 : 1));
        if (P.half) restful = Math.max(restful, P.level);
      } else if (!P.half && avg > 26) {
        rest();
        use(restful);
      }
      return forget();
    }
    slow = 0;
    calm += secs;
    if (trial && calm > 8) {
      if (trial.up) wait = Math.max(SOON, wait / 2);
      trial = null;
    }
    if (calm > wait && P.level > top() && !trial && !P.half && !P.thrift) {
      calm = 0;
      trial = { up: true };
      use(P.level - 1);
      return forget();
    }
    again();
  }
  // the battery saver: 30 pictures a second, a little less sharp, small shadows
  P.save = (on) => {
    P.thrift = on;
    P.saver = P.half = on;
    halfT = 0;
    trial = null;
    use(on ? LOW : 1);
    forget();
  };
  // as light as it gets and still late: an even 30 looks better than an uneven 40, and lets the phone cool
  const rest = () => {
    P.half = true;
    halfT = cool;
    cool = Math.min(600, cool * 2);
  };
  const again = () => {
    n = took = 0;
  };
  const forget = () => {
    took = 0;
    n = -8; // the first frames after a change are always slow
  };
  // Every screen refresh asks: draw now? At most about 60 times a second, 30 when resting.
  P.due = (ms) => {
    const gap = prev ? ms - prev : 0;
    prev = ms;
    idle = ms - touched > LONG;
    // one long wait is a hiccup and does not count; several in a row are a tablet that cannot keep up
    if (!gap || idle) forget(); // half the work says nothing about how sharp it may be
    else if (gap <= 250 || held) {
      if (n >= 0) took += gaps[n] = Math.min(gap, 250);
      if (++n >= N || (n >= FEW && took > ROUND)) judge();
    }
    held = gap > 250;
    const every = P.half || idle ? 1000 / 30 : 1000 / 60,
      skip = Math.max(1, Math.round(every / refresh)) * refresh;
    if (ms - drawn < skip - refresh * 0.5) return false;
    drawn = ms;
    return true;
  };
  P.wake = () => {
    prev = drawn = 0;
    touched = performance.now();
    forget();
  };
  P.begin = () => {
    let l = 1;
    try {
      l = +(localStorage.getItem(KEY) ?? 1) || 0;
    } catch {}
    use(l);
    // a nearly empty battery: 30 pictures a second
    navigator.getBattery?.().then(
      (b) => {
        const see = () => {
          const low = P.thrift || (!b.charging && b.level <= 0.15);
          if (low === P.saver) return; // one per cent more or less changes nothing
          P.saver = P.half = low;
          halfT = 0;
          forget();
        };
        see();
        for (const e of ['chargingchange', 'levelchange']) b.addEventListener(e, see);
      },
      () => {},
    );
  };
  return P;
})();
