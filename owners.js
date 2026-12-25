// The people behind the counters are neighbours too: what each of them likes, their story in four parts, and what a friend gets in their shop.
// Adds to KEEPERS (town.js), BONDS (friends.js), TALK (talk.js), CHAT and THANKS (town.js). FRIENDS is everybody you can grow fond of.
const FRIENDS = (() => {
  const O = {
    burl: {
      fav: 'pancake',
      bond: { way: 'bring', item: 'wood', n: 4, loves: ['pine', 'honey', 'smoky'], likes: ['jam', 'tea'], nope: ['bubblegum'], tip: 'Bring wood for the chairs' },
      ch: [
        { act: 'look', pic: 'chair', say: 'There’s one chair I never sell. It isn’t finished.', memo: 'Burl keeps an unfinished chair at the back of the workshop.' },
        { act: 'shake', pic: 'plan', say: 'My dad started it. He never said who it was for.', memo: 'Burl’s dad began that chair, and never told anyone who it was for.' },
        { act: 'look', pic: 'seat', say: 'Look under the seat. That’s Dad’s writing. That’s my name.', memo: 'Under the seat, in pencil: “For Burl, when he’s big enough.”' },
        { act: 'cheer', pic: 'chairheart', say: 'I finished it last night. Then I sat down. It fits.', memo: 'Burl finished his dad’s chair. It fits him perfectly.' },
      ],
      talk: {
        you: 'Ah, {you}! Is that table still standing straight?',
        again: ['That’s enough wood for one day, neighbour.', 'I’m still sawing the wood from last time!'],
        gift: ['For me? I’ll build a shelf for it.', 'Somebody made this with care. I can tell.', 'Tea with honey! You know how to treat a bear.'],
      },
      thanks: 'Look how straight the grain is! This will be a good chair.',
    },
    mabel: {
      fav: 'tea',
      bond: { way: 'sit', night: 1, loves: ['lavender', 'chews', 'necklace'], likes: ['flower', 'tea'], nope: ['toffee'], tip: 'Sit down together after work' },
      ch: [
        { act: 'look', pic: 'scraps', say: 'I keep a small square of everything I sew.', memo: 'Mabel saves one small square of everything she sews.' },
        { act: 'bow', pic: 'apron', say: 'This blue one was your gran’s apron. I’d know it anywhere.', memo: 'One of the squares was cut from Gran May’s apron.' },
        { act: 'shake', pic: 'gap', say: 'My quilt is nearly finished. There’s one square missing.', memo: 'All the squares are becoming a quilt, with one gap in the middle.' },
        { act: 'cheer', pic: 'quilt', say: 'It was yours, dear! Now the whole cove is in it.', memo: 'A square of your apron finished the quilt. Everybody in the cove is in it.' },
      ],
      talk: {
        you: 'Stand still, {you}. There’s a loose thread. Got it.',
        again: ['My feet have forgiven me for today. Thank you.', 'Let’s sit down together again tomorrow.'],
        night: 'Come back after closing. We’ll rest our feet together.',
        over: 'Thank you, dear. Nobody ever asks a tailor to sit.',
        gift: ['You shouldn’t have! But I’m glad you did.', 'How pretty. I’ll sew a little bag for it.', 'Ribbons! Oh, dear, now I’ll be up all night sewing!'],
      },
    },
    nutmeg: {
      fav: 'pie',
      bond: { way: 'bring', item: 'fruit', n: 3, loves: ['windup', 'cmilk', 'ghostbook'], likes: ['fun', 'sweet'], nope: ['liquorice'], tip: 'Bring fruit for the animals' },
      ch: [
        { act: 'look', pic: 'cosybed', say: 'I make this tiny bed every night. Nobody sleeps in it.', memo: 'In Nutmeg’s shop there is one tiny bed that is always empty.' },
        { act: 'shake', pic: 'mouse', say: 'It’s for Nibs. He packed one crumb and went exploring.', memo: 'Nibs the dormouse packed a crumb one day and went to see the world.' },
        { act: 'look', pic: 'biscuit', say: 'Look at the biscuit I left out. Those are tiny bites!', memo: 'Every night Nutmeg leaves a biscuit out. Now it has small bites in it.' },
        { act: 'cheer', pic: 'mice', say: 'Nibs is home, with eleven children! And I made one bed!', memo: 'Nibs came home with a big family. The tiny bed is very full.' },
      ],
      talk: {
        you: 'Hello, {you}. The kittens know your footsteps.',
        again: ['They’re all full. I can hear them snoring from here.', 'Bring more tomorrow. The tortoise will stay awake for you.'],
        gift: ['Oh! I’ll hide it somewhere safe. I hope I find it.', 'For me? Usually it’s all for the animals.', 'A party cake? Everybody, paws off! It’s mine!'],
      },
      thanks: 'Fruit salad for everyone. Smallest ones first, please.',
    },
    swatch: {
      fav: 'peach',
      bond: { way: 'bring', item: 'shell', n: 2, loves: ['bubblegum', 'tulips', 'paints'], likes: ['sweet', 'flower'], nope: ['smoky'], tip: 'Bring shells to grind for paint' },
      ch: [
        { act: 'look', pic: 'grey', say: 'I’ll tell you a secret. I can’t see red.', memo: 'Swatch sells every colour there is, but has never seen red.' },
        { act: 'bow', pic: 'jam', say: 'I know my tins by smell. Red smells of jam!', memo: 'Swatch can tell the paints apart by smell. Red smells of jam.' },
        { act: 'look', pic: 'sunset', say: 'What’s a sunset like for you? Tell me slowly.', memo: 'You told Swatch about a sunset, and every word was written down.' },
        { act: 'cheer', pic: 'painting', say: 'I painted the sunset you gave me! Is it right?', memo: 'Swatch painted your sunset with a nose instead of eyes. It’s perfect.' },
      ],
      talk: {
        you: '{you}! I spotted you right over the rooftops!',
        again: ['I’m still grinding this morning’s shells!', 'That’s enough grinding for today. My neck needs a rest!'],
        gift: ['How kind! Tell me, what colour is it to you?', 'Ooh, I want to paint something to match!', 'An opal! It’s every colour at once! Even mine!'],
      },
      thanks: 'These will make the softest white you ever saw!',
    },
    truffle: {
      fav: 'cocoa',
      bond: { way: 'letter', loves: ['bouquet', 'necklace', 'flowercrown'], likes: ['sweet', 'cosy', 'made'], nope: ['cmilk'], tip: 'Take a surprise to somebody' },
      ch: [
        { act: 'look', pic: 'oneparcel', say: 'I wrap one extra present every night. Don’t ask why!', memo: 'Truffle wraps one extra present every night, and won’t say who it is for.' },
        { act: 'shake', pic: 'parcelpile', say: 'There are ninety under my bed now. I sleep very high!', memo: 'There are ninety small presents under Truffle’s bed, and none has a name on it.' },
        { act: 'look', pic: 'namelist', say: 'Some people never get a present. I’ve made a list.', memo: 'Truffle keeps a list of everybody who never gets a present.' },
        { act: 'cheer', pic: 'doorstep', say: 'I left one on every doorstep. Did you hear them shout?', memo: 'One foggy morning there was a present on every doorstep in the cove.' },
      ],
      talk: {
        you: '{you}! Guess what’s behind my back! No, guess again!',
        again: ['One surprise a day, or it stops being a surprise!', 'I’m still wrapping tomorrow’s. No peeking!'],
        busy: 'Your hands are full! Deliver that letter first.',
        run: 'Could you sneak this to {who}? Say you never saw me!',
        gift: ['For me? People only ever buy them here!', 'You carried it all the way back to me? Sweet!', 'You MADE this? Nobody ever makes me anything!'],
      },
    },
    curtis: {
      fav: 'cocoa',
      bond: { way: 'song', night: 1, loves: ['roses', 'ccherry', 'vanilla'], likes: ['flower', 'choc'], nope: ['socks'], tip: 'Sing a duet after work' },
      ch: [
        { act: 'look', pic: 'comb', say: 'Come closer. I have a secret, and I’m wearing it.', memo: 'Curtis has a secret, and it has something to do with that mane.' },
        { act: 'shake', pic: 'wig', say: 'It’s a wig. My own hair never grew back.', memo: 'The famous mane is a wig. The real one is rather short and fluffy.' },
        { act: 'bow', pic: 'mirror', say: 'So I make sure everybody else feels gorgeous.', memo: 'Curtis knows how it feels to hide. Nobody leaves the salon feeling plain.' },
        { act: 'cheer', pic: 'bare', say: 'I went out without it! I nearly turned back. Nine compliments!', memo: 'Curtis walked all through town with no wig on, head held high.' },
      ],
      talk: {
        you: '{you}, darling! Turn around. Yes. Fabulous.',
        again: ['My voice needs its beauty sleep.', 'An encore? Tomorrow, darling. Always leave them wanting more.'],
        night: 'I only sing by moonlight. Come back later.',
        over: ['That was brave. The tune may need a rest, but brave.', 'Listen to us, darling! We should be on posters!'],
        gift: ['For me? You thought of me while you were shopping?', 'Exquisite. It goes with my eyes.', 'Candlelight! Nothing is kinder to a face, darling!'],
      },
    },
    penny: {
      fav: 'toast',
      bond: { way: 'letter', loves: ['mints', 'puzzle', 'corange'], likes: ['clever', 'sweet'], nope: ['bubbles'], bonus: 'bank', each: 0.05, tip: 'Carry an envelope across town' },
      ch: [
        { act: 'look', pic: 'chest', say: 'There’s a box in my safe with no name on it.', memo: 'There is a box in the bank’s safe that nobody has ever asked for.' },
        { act: 'shake', pic: 'humbox', say: 'I gave it a careful shake. It hummed at me!', memo: 'The box doesn’t rattle like money does. It hums.' },
        { act: 'look', pic: 'umbrella', say: 'The label says: “For a rainy day.” How sensible!', memo: 'On the lid it says: “For a rainy day.” Penny has been watching the sky.' },
        { act: 'cheer', pic: 'musicbox', say: 'It rained, so I opened it. And I danced!', memo: 'It was a music box. Penny danced in the rain, and forgot to count the steps.' },
      ],
      talk: {
        you: 'Good day, {you}. Wait. Thirty-nine, forty. Now, hello!',
        again: ['That envelope arrived on the minute. Splendid work!', 'No more letters today. The books are balanced.'],
        busy: 'You’re already carrying one letter. One at a time, please!',
        run: 'Would you take this envelope to {who}? Keep it flat, please.',
        gift: ['How generous! I’ll put it in the safe.', 'Very fine indeed. I’ll note it under “joys”.', 'Sweets! I’ll save them. Well, I’ll save one.'],
      },
    },
  };
  for (const k of KEEPERS) {
    const o = O[k.id];
    if (!o) continue;
    Object.assign(k, { own: 1, lv: MOVES[k.id].lv, fav: o.fav, ch: o.ch });
    // a friend pays a little less with every heart; the banker’s coins grow a little faster
    BONDS[k.id] = { bonus: 'deal', each: 0.03, ...o.bond };
    Object.assign(TALK[k.id], o.talk);
    CHAT[k.id] = k.says;
    if (o.thanks) THANKS[k.id] = o.thanks;
  }
  for (const id in GIFTTALK) {
    const { love, ...o } = GIFTTALK[id];
    Object.assign(TALK[id], o);
    TALK[id].gift[2] = love;
  }
  return [...REGULARS, ...KEEPERS.filter((k) => k.own)];
})();
