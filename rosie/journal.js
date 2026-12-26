// A friend's page holds up to six dated moments. Keep just the ids of the
// things that happened. The pictures and captions come from the current game.
const Journal = (() => {
  // A second choice for a particular kind of day. It can only come from the
  // menu on the board, just like the usual dish. No additional stock to keep.
  const also = {
    pell: ['toast', 'wind'], bram: ['chowder', 'cold'], finlo: ['tea', 'early'],
    thimble: ['biscuit', 'early'], nim: ['lemonade', 'bright'], juniper: ['popcorn', 'wind'],
    marlo: ['fishchips', 'cold'], poppy: ['tea', 'cold'], rusty: ['toastie', 'early'],
    iris: ['lemonade', 'bright'], rory: ['cocoa', 'late'], tumble: ['shortbread', 'cold'],
    basil: ['smoothie', 'bright'], olive: ['coffee', 'late'], quill: ['chai', 'late'],
    hush: ['tea', 'snow'], burl: ['toastie', 'cold'], mabel: ['coffee', 'early'],
    nutmeg: ['waffle', 'bright'], swatch: ['lemonade', 'bright'], truffle: ['shortbread', 'cold'],
    curtis: ['tea', 'late'], penny: ['biscuit', 'early'],
  };
  const when = {
    bright: 'On a sunny day', cold: 'In rain or snow', snow: 'When it snows', wind: 'On windy days',
    early: 'Early in the day', late: 'Near closing time',
  };
  function inMood(day, part, weather) {
    if (day === 'early') return part < .45;
    if (day === 'late') return part > .66;
    if (day === 'cold') return weather === 'rain' || weather === 'snow';
    if (day === 'bright') return weather === 'sun' || weather === 'hot';
    return day === weather;
  }
  function second(id, menu, part, weather) {
    const pair = also[id];
    if (!pair || !inMood(pair[1], part, weather)) return '';
    return menu.some(d => d.id === pair[0]) ? pair[0] : '';
  }
  const activity = {
    letter: 'Delivered a letter', bring: 'Brought supplies', sit: 'Sat together', splash: 'Jumped in puddles',
    race: 'Raced together', song: 'Made music together', stars: 'Watched the stars',
  };
  function mark(S, id, type, item = '', rating = 0) {
    if (!Object.prototype.hasOwnProperty.call(BONDS, id)) return;
    const bond = S.bond[id] ||= { did: -1, gave: -1, knows: {} };
    const rows = Array.isArray(bond.days) ? bond.days : [];
    // Only one of each kind each day. A story, a present or a visit makes
    // a plain hello that day redundant. Keep the permanent story cards.
    if (type === 'chat' && rows.some(a=>a?.[0]===S.total)) return;
    const older = rows.filter(a => Array.isArray(a) && !(a[0] === S.total && (a[3] === type || a[3] === 'chat')));
    bond.days = [[S.total, S.season, S.dayIn, type, item, rating], ...older.slice(0,5)];
  }
  function served(S,c) {
    const r = c.reg;
    if (!r || c.sad) return;
    const bond = S.bond[r.id] ||= { did:-1, gave:-1, knows:{} };
    if (c.dish === r.fav) bond.usual = 1;
    if (c.second && c.dish === c.second && c.fav === c.second) bond.other = 1;
    if (c.admired && Decor.BY[c.admired]) bond.piece = c.admired;
    mark(S, r.id, 'meal', c.dish, c.just ? 1 : 0);
  }
  function learned(S,c,id) {
    if (!c.reg || id !== c.fav) return false;
    const b = S.bond[c.reg.id];
    return !!b && (id === c.reg.fav && b.usual === 1 || id === c.second && b.other === 1);
  }
  const own = (table, id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(table, id) && table[id];
  function page(S,r,D,esc,taste) {
    const b = S.bond[r.id] || {}, other = also[r.id], usual = S.dish[r.fav] && D[r.fav];
    const row = (pic, caption, note, tag='') => `<div class="leaf-line"><i data-i="${pic}:43"></i><div><small>${esc(caption)}</small><strong>${esc(note)}</strong></div>${tag}</div>`;
    const card = (d, title) => row('food:'+d.id, title, d.name, S.menu.includes(d.id)?'<span>On menu</span>':'');
    const notes = [];
    if (usual) notes.push(card(usual, b.usual ? 'Their usual' : 'Favourite'));
    if (b.other === 1 && other && S.dish[other[0]] && D[other[0]]) notes.push(card(D[other[0]],when[other[1]]));
    const piece = own(Decor.BY,b.piece);
    if (piece && S.decor.some(p=>p.id===b.piece)) notes.push(row('decor:'+b.piece,'Liked in the cafe',piece.name));
    const lines = [];
    for (const a of (Array.isArray(b.days) ? b.days.slice(0,6) : [])) {
      if (!Array.isArray(a)) continue;
      const [day,season,when,type,item,n] = a;
      if (!Number.isInteger(day) || day > S.total || !Number.isInteger(season) || !SEASONS[season] || !Number.isInteger(when) || when<0 || when>27) continue;
      const date = day===S.total ? 'Today' : day===S.total-1 ? 'Yesterday' : SEASONS[season].name + ' ' + (when + 1);
      if (type==='meal' && own(D,item) && (S.dish[item] || S.batch[item] !== undefined || S.special === item))
        lines.push(row('food:'+item, date + (n===1?' · Perfect!':''), 'Served ' + D[item].name));
      if (type==='present' && own(PRESENT,item) && Number.isInteger(n) && n>=0 && n<=3 && b.knows?.[item]===n)
        lines.push(row('gift:'+item, date + ' · ' + taste(n), PRESENT[item].name));
      if (type==='chat') lines.push(row('folk:'+r.id,date,'Stopped for a chat'));
      if (type==='day' && own(activity,item) && item===BONDS[r.id].way)
        lines.push(row(WAYS_TO[item].pic, date, activity[item]));
      if (type==='story' && Number.isInteger(n) && n>=0 && n<S.told[r.id] && r.ch[n])
        lines.push(row('icon:m-'+r.ch[n].pic,date,r.ch[n].memo));
    }
    if (!notes.length && !lines.length) return '';
    return `<section class="journal">
      ${notes.length?'<div class="leaf-top">'+notes.join('')+'</div>':''}
      ${lines.length?'<h3>Our days together</h3>'+lines[0]:''}
      ${lines.length>1?'<details><summary>Earlier notes</summary>'+lines.slice(1).join('')+'</details>':''}
    </section>`;
  }
  return { second, mark, served, learned, page };
})();
