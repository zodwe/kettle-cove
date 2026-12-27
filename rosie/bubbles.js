// Talking without text boxes: say() puts a few words over a head, emote() pops a drawn feeling, gesture() moves the body.
// Nothing here ever waits for a tap or stops anybody walking.
Object.assign(ICON, {
  'emo-heart'(g) {
    pa(g, 'M0 14C-23 0-13-16 0-7C13-16 23 0 0 14Z', '#ff6f86', '#b8364f', 2.4);
    pa(g, 'M-9-3Q-8-7-4-7', null, '#fff', 2.8);
  },
  'emo-note'(g) {
    pa(g, 'M-6 9V-11L10-14V5', null, '#2b6a8c', 3.4);
    pa(g, 'M-6-7L10-10', null, '#2b6a8c', 4);
    el(g, -10, 10, 5.4, 4.2, '#57c0c8', '#2b6a8c', 2.2, -0.3);
    el(g, 6, 6, 5.4, 4.2, '#57c0c8', '#2b6a8c', 2.2, -0.3);
  },
  'emo-sleep'(g) {
    pa(g, 'M-13-1H-1L-13 13H0', null, '#5a68b8', 4);
    pa(g, 'M4-14H13L4-4H14', null, '#8f9be0', 3.2);
  },
  'emo-spark'(g) {
    pa(g, 'M-3-15Q-1-1 12 2Q-1 4-3 16Q-5 4-17 2Q-5-1-3-15Z', '#ffd24d', '#b9822e', 2);
    pa(g, 'M11-15Q12-10 17-9Q12-8 11-3Q10-8 5-9Q10-10 11-15Z', '#fff3a8', '#b9822e', 1.6);
  },
  'emo-sweat'(g) {
    pa(g, 'M3-15C14 0 13 13 2 13C-9 13-10 0 3-15Z', '#8fd6f2', '#2f7ea8', 2.4);
    pa(g, 'M-3 4Q-2 8 2 9', null, '#fff', 2.8);
  },
  'emo-question'(g) {
    pa(g, 'M-7-7C-7-17 9-16 8-6C8 0 0 0 0 6', null, '#26838b', 5);
    el(g, 0, 13, 3, 3, '#26838b');
  },
  'emo-bang'(g) {
    pa(g, 'M-4-15H5L2.5 5H-1.5Z', '#ff8a3c', '#b4501c', 2);
    el(g, 0.5, 12, 3.6, 3.6, '#ff8a3c', '#b4501c', 2);
  },
  'emo-sad'(g) {
    // a small grey cloud with one tear
    for (const [x, y, r] of [[-7, -2, 7], [1, -6, 8.5], [8, -1, 6.5]]) el(g, x, y, r, r * 0.9, '#b9c9d6', '#5b7486', 2.2);
    el(g, 0, 0, 12, 5, '#b9c9d6');
    pa(g, 'M1 5C5 11 4 15 1 15S-3 11 1 5Z', '#6fc3ea', '#2f7fa8', 1.8);
  },
  'emo-star'(g) {
    pa(
      g,
      'M0-16C2.5-7 4-5.5 15-5C6.5 1.5 6 3.5 9.5 14C1.5 8.5-1.5 8.5-9.5 14C-6 3.5-6.5 1.5-15-5C-4-5.5-2.5-7 0-16Z',
      '#ffcf4a',
      '#b9822e',
      2.2,
    );
    face(g, 0, 3.4, {});
  },
});
const AT3 = new THREE.Vector3();
const Bubbles = {
  list: [], // { body, e, t, len, kind }, at most one of each kind over a head
  box: null,
  tall: { quill: 3.0, nim: 2.5, thimble: 1.9, hush: 2.5 },
  add(kind, body, len, cls, node) {
    if (!body) return;
    this.box ||= document.getElementById('over');
    this.roof ||= document.getElementById('hud');
    for (const b of this.list) if (b.body === body && b.kind === kind) this.end(b);
    this.list = this.list.filter((b) => !b.dead);
    const e = document.createElement('div'),
      i = document.createElement('div');
    e.className = 'over';
    i.className = cls;
    i.append(node);
    e.append(i);
    e.style.visibility = 'hidden'; // until place() knows where the head is
    this.box.append(e);
    this.list.push({ body, e, i, t: 0, len, kind, w: 0 });
  },
  end(b) {
    b.dead = 1;
    b.e.remove();
  },
  over(body) {
    return this.list.some((b) => b.body === body);
  },
  drop(body) {
    // somebody left: take their words along (no body: everyone)
    for (const b of this.list) if (!body || b.body === body) this.end(b);
    this.list = this.list.filter((b) => !b.dead);
  },
  tick(dt) {
    let gone = 0;
    for (const b of this.list) {
      if (b.waiting && (b.delay = (b.delay || 0) + dt) < 4) continue;
      b.t += dt;
      if (b.asleep && b.body.act !== 'sleep') (b.asleep = 0), (b.len = Math.min(b.len, b.t + 0.22)); // awake again: no more Zs
      if (b.t > b.len - 0.22) b.i.classList.add('out');
      if (b.t > b.len) {
        this.end(b);
        gone = 1;
      }
    }
    if (gone) this.list = this.list.filter((b) => !b.dead);
  },
  // where the top of somebody's head is: over their feet, or, when they lie, sit or nod, wherever the head has gone
  top(o, k) {
    // Follow pet height, including pets positioned inside the shop group.
    if (o.pen || (k === 'feel' && o.m?.tall && o.all && o.g)) {
      o.g.getWorldPosition(AT3);
      AT3.y += o.all.position.y + o.m.tall + .08;
      return AT3;
    }
    const head = o.R?.head || o.head,
      up = o.R ? Math.max(1.6, o.R.tall + 0.4) : this.tall[o.look] || 2.3; // just clear of the hat
    AT3.set(o.x, o.y + up + (o.sit ? 0.2 : 0), o.z);
    if (!head?.getWorldPosition) return AT3;
    const flat = o.R && Math.abs(o.R.g.rotation.x) > 0.4;
    if (k !== 'doze' && !flat) return AT3;
    const y = AT3.y;
    head.getWorldPosition(AT3);
    AT3.y = o.R && !flat ? Math.max(AT3.y + 0.5, y - 0.35) : AT3.y + (o.R ? 0.45 : 0.3);
    return AT3;
  },
  place(hideSleep = false) {
    if (!this.list.length) return;
    // the strip along the top stays readable; measured now and then, because asking makes the browser lay out the page
    if (!(this.wait-- > 0)) {
      this.wait = 40;
      this.high = this.roof?.offsetHeight || 0;
    }
    const roof = this.high, captions = [];
    for (const b of this.list) {
      const o = b.body,
        q = this.top(o, b.kind),
        [x, y, f] = World.project(q.x, q.y, q.z);
      const on = !(hideSleep && b.kind === 'doze') && f !== false && !(o.L && o.R?.g.visible === false) && x > -40 && x < World.w + 40 && y > roof + 44 && y < World.h + 40;
      b.waiting = false;
      if (b.on !== on) (b.on = on), (b.e.style.visibility = on ? '' : 'hidden');
      if (!on) continue;
      b.w ||= b.i.offsetWidth / 2 + 8;
      const px = b.kind !== 'feel' && b.kind !== 'doze' ? Math.max(b.w, Math.min(World.w - b.w, x)) : x;
      // a feeling pops above the words
      const words = b.kind !== 'say' && this.list.find((q) => q.body === o && (q.kind === 'say' || (b.kind === 'feel' && q.kind === 'paid')));
      const lift = words ? (words.h ||= words.i.offsetHeight + 4) : 0;
      // On the first shift the receipt travels with the departing guest.
      // Keep its lower edge above the cafe menu and the closing button.
      let bottom = y - lift;
      if (b.kind === 'say') {
        const height = b.h ||= b.i.offsetHeight + 4;
        // Stack short replies. If the HUD is in the way, let the first speaker finish.
        for (const r of captions) {
          if (Math.abs(px-r.x) < b.w+r.w && bottom > r.top-10 && bottom-height < r.bottom+10)
            bottom = r.top-10;
        }
        if (bottom-height < roof && bottom < y) {
          b.waiting = true;
          b.on = false;
          b.e.style.visibility = 'hidden';
          continue;
        }
        captions.push({x:px,w:b.w,top:bottom-height,bottom});
        captions.sort((a,b)=>b.bottom-a.bottom);
      }
      const ty = bottom.toFixed(1) + 'px';
      const at = 'translate(' + px.toFixed(1) + 'px,' + (b.kind === 'paid' ? 'min(' + ty + ',calc(100vh - 84px - var(--sb)))' : ty) + ')';
      if (b.at !== at) b.e.style.transform = b.at = at;
      if (b.kind !== 'say') continue;
      const tail = (x - px).toFixed(1) + 'px';
      if (b.tail !== tail) b.i.style.setProperty('--tail', (b.tail = tail));
    }
  },
};
// a few words over a head; `text` is plain text (never HTML), 12 words at most
function say(body, text, secs) {
  if (!body || !text) return;
  const s = document.createElement('span');
  s.textContent = text;
  Bubbles.add('say', body, Math.max(secs || 0, READ(text)), 'words ' + (typeof body.look === 'string' ? 'v-' + body.look : ''), s);
  Sound.voice?.(body.look, text);
}
// a feeling: heart, note, sleep, spark, sweat, question, bang, star. Or any picture, such as 'food:pie' or 'icon:coin'
function emote(body, kind, secs) {
  if (!body) return;
  if (kind === 'sleep') return doze(body, secs);
  const [k, id] = kind.includes(':') ? kind.split(':') : ['icon', 'emo-' + kind],
    pic = kind.includes(':');
  if (k === 'icon' && !ICON[id]) return;
  Bubbles.add('feel', body, secs || 1.8, pic ? 'thing' : 'feel', icon(k, id, pic ? 46 : 38));
}
// asleep: three Zs that rise from the head, one after another, for as long as this is asked for again
function doze(body, secs = 2.6) {
  const now = Bubbles.list.find((b) => b.body === body && b.kind === 'doze');
  if (now && now.t < now.len - 0.25) return void (now.len = Math.max(now.len, now.t + secs));
  const s = document.createElement('span');
  for (let i = 0; i < 3; i++) s.append(Object.assign(document.createElement('b'), { textContent: i ? 'z' : 'Z' }));
  Bubbles.add('doze', body, secs, 'zz' + (body.R ? '' : ' small'), s);
  Bubbles.list.at(-1).asleep = body.act === 'sleep';
}
// play one movement: wave, cheer, bow, shake, pick, fish, sleep, dance, look. animate() reads b.act and b.actT.
function gesture(body, act, secs = 1.4) {
  if (!body) return;
  body.act = act;
  body.actT = 0;
  body.actLen = secs;
}
