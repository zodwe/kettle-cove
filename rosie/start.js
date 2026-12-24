// First on the page: shows how far the cove has been laid out, and says something friendly when it cannot be.
const Start = {
  ready: false,
  dead: false,
  // k: 0..1, how far the little boat has sailed across the title picture
  far(k) {
    document.getElementById('title').style.setProperty('--far', k.toFixed(3));
  },
  fail(words, button = 'Try again') {
    if (this.dead) return;
    this.dead = true;
    const $ = (i) => document.getElementById(i),
      go = $('go');
    $('title').hidden = false;
    $('title').classList.remove('in');
    $('nameTag').hidden = $('cafe').hidden = true;
    $('load').hidden = false;
    $('load').textContent = words;
    go.disabled = false;
    go.type = 'button';
    go.textContent = button;
    go.onclick = () => {
      go.disabled = true;
      go.textContent = 'One moment…';
      location.reload();
    };
  },
};
// a script that never arrived (no signal, blocked), or one that broke before the game was up
addEventListener(
  'error',
  (e) => {
    if (Start.ready) return;
    if (e.target?.tagName === 'SCRIPT') Start.fail('No signal reached the cove.');
    else if (e.error && !Start.dead) Start.fail('The cove tripped over something.');
  },
  true,
);
setTimeout(() => {
  if (!window.THREE && !Start.dead) document.getElementById('load').textContent = 'A slow tide today. Still trying…';
}, 9000);
// the letters may come later: the page never waits for them
{
  const f = document.getElementById('fonts');
  f.onload = () => (f.media = 'all');
  if (f.sheet) f.media = 'all';
}
