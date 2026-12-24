// Everything a designer would want to tweak: prices, seasons, characters, stories.
const SEASONS = [
  {
    name: 'Autumn',
    fest: 'Harvest Moon',
    sky: ['#7db9d4', '#ffe3bb'],
    sea: ['#76b9bd', '#357f97'],
    grass: ['#dcc866', '#b79d47', '#8c7a3d'],
    tree: ['#f9b552', '#e87f3a', '#c4502f'],
    sand: '#f0d7a8',
    bit: '#ea8a3f',
    line: 'Copper hills, warm cups.',
  },
  {
    name: 'Winter',
    fest: 'The Longest Night',
    sky: ['#8fb4d6', '#f5ecf2'],
    sea: ['#8fbccb', '#47809f'],
    grass: ['#ffffff', '#dfeaf3', '#b4cbdc'],
    tree: ['#ffffff', '#dbe8f2', '#a9c2d6'],
    sand: '#eef0ee',
    bit: '#ffffff',
    line: 'Snow on the sand!',
  },
  {
    name: 'Spring',
    fest: 'Blossom Tide',
    sky: ['#6fc3e6', '#fbeede'],
    sea: ['#7fd0d6', '#3f9fb8'],
    grass: ['#a6d977', '#74b85a', '#4f9656'],
    tree: ['#fbd3de', '#f5a9c0', '#dd7f9f'],
    sand: '#f6e3bd',
    bit: '#f9b9cc',
    line: 'Blossom on the wind.',
  },
  {
    name: 'Summer',
    fest: 'Lantern Night',
    sky: ['#2f9be0', '#c6eefb'],
    sea: ['#57c9dc', '#1c86b8'],
    grass: ['#8fd45f', '#4faa4e', '#2f8450'],
    tree: ['#86cc5c', '#4aa550', '#2b7d4c'],
    sand: '#fbe6b4',
    bit: '#fff6c9',
    line: 'Hot decks, cold drinks.',
  },
];
const FIRST = 1, // the season a new game begins in: winter. Everything that happens once a season goes round from there
  nthOf = (season) => (season - FIRST + 4) % 4; // which season of the year it is, 0..3
const DAYS_PER_SEASON = 28, // four weeks; the last night is the festival
  DAY_LEN = 240, // seconds from morning to bedtime; the clock runs in town and in the cafe alike
  CLOSE = 0.8, // the part of the day when the cafe has to shut
  NIGHT_AT = 0.62;

const WEATHER = {
  sun: { name: 'Clear skies', tip: 'Out for a stroll?' },
  hot: { name: 'Heatwave', tip: 'Cold things sell best.', likes: 'cold' },
  rain: { name: 'Soft rain', tip: 'Warm things sell best.', likes: 'warm' },
  wind: { name: 'Sea breeze', tip: 'Baked things sell best.', likes: 'baked' },
  snow: { name: 'Snowfall', tip: 'Warm things sell best.', likes: 'warm' },
};
// Four weeks of weather for every season, the same each year, so the calendar can tell. The first days show what a season is like.
const WEATHER_BY_SEASON = [
  [['sun', 'wind', 'rain', 'sun', 'sun'], ['sun', 'sun', 'wind', 'rain', 'sun', 'wind', 'rain']],
  [['snow', 'sun', 'snow', 'wind', 'snow'], ['snow', 'sun', 'snow', 'wind', 'sun', 'snow']],
  [['sun', 'wind', 'sun', 'rain', 'sun'], ['sun', 'sun', 'rain', 'wind', 'sun', 'sun', 'rain']],
  [['sun', 'hot', 'wind', 'hot', 'sun'], ['sun', 'hot', 'sun', 'wind', 'hot', 'sun', 'rain']],
].map(([first, mix], s) => {
  let q = s * 7 + 3;
  return Array.from({ length: DAYS_PER_SEASON }, (_, i) => (i < first.length ? first[i] : i === DAYS_PER_SEASON - 1 ? (s === 1 ? 'snow' : 'sun') : i === 17 && s % 2 === 0 ? 'sun' : /* a clear sky for the eclipse */ mix[(q = (q * 31 + 17 + i) % 101) % mix.length]));
});

// `uses`: what goes into it. A plate takes up to FRESH_MAX of it from the bag, and for each one the guest pays FRESH more.
const FRESH = 0.1,
  FRESH_MAX = 3;
// The four recipes Uncle Zak hid around the cove (gran.js), one for each season. They are never sold.
const GRANS = [
  { id: 'crumble', name: 'Uncle Zak’s crumble', uses: 'fruit', base: 62, cook: 3.4, lv: 1, kind: 'baked', season: 0, gran: 0 },
  { id: 'buns', name: 'Snowed-in buns', uses: 'wood', base: 16, cook: 3.4, lv: 1, kind: 'baked', season: 1, gran: 1 },
  { id: 'trifle', name: 'Oops trifle', uses: 'fruit', base: 30, cook: 3, lv: 1, kind: 'cold', season: 2, gran: 2 },
  { id: 'float', name: 'Sleepy island float', uses: 'shell', base: 46, cook: 2.8, lv: 1, kind: 'cold', season: 3, gran: 3 },
];
const DISHES = [
  { id: 'coffee', name: 'Harbour coffee', uses: 'ground', base: 5, cook: 2.2, lv: 1, cost: { coins: 0 }, kind: 'warm' },
  { id: 'biscuit', name: 'Jar biscuits', uses: 'ground', base: 5, cook: 2.2, lv: 1, cost: { coins: 0 }, kind: 'baked' },
  {
    id: 'tea',
    name: 'Cove tea',
    uses: 'ground',
    base: 5,
    cook: 2.2,
    lv: 1,
    cost: { coins: 12 },
    kind: 'warm',
  },
  {
    id: 'shell',
    name: 'Shell madeleine',
    uses: 'shell',
    base: 7,
    cook: 2.8,
    lv: 1,
    cost: { coins: 24 },
    kind: 'baked',
  },
  {
    id: 'pie',
    name: 'Pumpkin pie',
    uses: 'fruit',
    base: 10,
    cook: 3.8,
    lv: 4,
    cost: { coins: 240 },
    kind: 'baked',
    season: 0,
  },
  {
    id: 'popcorn',
    name: 'Harbour popcorn',
    uses: 'ground',
    base: 11,
    cook: 2.8,
    lv: 3,
    cost: { coins: 130 },
    kind: 'warm',
  },
  // seafood (need: Finlo has opened his shop and shares his recipes)
  {
    id: 'fishchips',
    name: 'Fish and chips',
    uses: 'fish',
    base: 12,
    cook: 3.4,
    lv: 3,
    need: 'finlo',
    cost: { coins: 160 },
    kind: 'warm',
  },
  {
    id: 'lemonade',
    name: 'Sunny lemonade',
    uses: 'fruit',
    base: 13,
    cook: 2.4,
    lv: 5,
    cost: { coins: 380 },
    kind: 'cold',
    season: 3,
  },
  {
    id: 'toast',
    name: 'Seaweed egg toast',
    uses: 'wood',
    base: 14,
    cook: 3.2,
    lv: 2,
    cost: { coins: 45 },
    kind: 'warm',
  },
  {
    id: 'icecream',
    name: 'Sea salt ice cream',
    uses: 'shell',
    base: 16,
    cook: 2.6,
    lv: 6,
    cost: { coins: 620 },
    kind: 'cold',
    season: 3,
  },
  {
    id: 'waffle',
    name: 'Berry waffles',
    uses: 'fruit',
    base: 18,
    cook: 3.4,
    lv: 5,
    cost: { coins: 420 },
    kind: 'baked',
  },
  {
    id: 'cocoa',
    name: 'Toasted cocoa',
    uses: 'wood',
    base: 19,
    cook: 3,
    lv: 7,
    cost: { coins: 1050 },
    kind: 'warm',
    season: 1,
  },
  {
    id: 'pizza',
    name: 'Cove pizza',
    uses: 'wood',
    base: 21,
    cook: 3.8,
    lv: 7,
    cost: { coins: 1000 },
    kind: 'baked',
  },
  {
    id: 'cupcake',
    name: 'Cloud cupcake',
    uses: 'ground',
    base: 23,
    cook: 3.4,
    lv: 8,
    cost: { coins: 1500 },
    kind: 'baked',
    season: 2,
  },
  {
    id: 'chowder',
    name: 'Prawn chowder',
    uses: 'fish',
    base: 25,
    cook: 3.6,
    lv: 8,
    need: 'finlo',
    cost: { coins: 1900 },
    kind: 'warm',
  },
  {
    id: 'sushi',
    name: 'Seaside sushi',
    uses: 'fish',
    base: 27,
    cook: 3.4,
    lv: 9,
    need: 'finlo',
    cost: { coins: 2400 },
    kind: 'cold',
  },
  {
    id: 'noodles',
    name: 'Lantern noodles',
    uses: 'wood',
    base: 30,
    cook: 3.4,
    lv: 9,
    cost: { coins: 3200 },
    kind: 'warm',
    season: 1,
  },
  { id: 'latte', name: 'Picture latte', uses: 'ground', base: 31, cook: 3, lv: 10, cost: { coins: 3900 }, kind: 'warm' },
  {
    id: 'pancake',
    name: 'Honey pancakes',
    uses: 'ground',
    base: 33,
    cook: 3.6,
    lv: 10,
    cost: { coins: 4500 },
    kind: 'baked',
  },
  {
    id: 'smoothie',
    name: 'Berry smoothie',
    uses: 'fruit',
    base: 36,
    cook: 2.4,
    lv: 11,
    cost: { coins: 5500 },
    kind: 'cold',
  },
  {
    id: 'smores',
    name: 'Campfire s’mores',
    uses: 'wood',
    base: 39,
    cook: 3.2,
    lv: 12,
    cost: { coins: 6800 },
    kind: 'warm',
    season: 0,
  },
  {
    id: 'blossom',
    name: 'Blossom soda',
    uses: 'ground',
    base: 42,
    cook: 2.4,
    lv: 13,
    cost: { coins: 9000 },
    kind: 'cold',
    season: 2,
  },
  {
    id: 'omelette',
    name: 'Sunshine omelette',
    uses: 'ground',
    base: 45,
    cook: 3.4,
    lv: 14,
    cost: { coins: 10800 },
    kind: 'warm',
  },
  {
    id: 'crab',
    name: 'Crab roll',
    uses: 'fish',
    base: 48,
    cook: 3.4,
    lv: 15,
    need: 'finlo',
    cost: { coins: 13600 },
    kind: 'baked',
  },
  {
    id: 'peach',
    name: 'Peach shaved ice',
    uses: 'fruit',
    base: 54,
    cook: 2.8,
    lv: 16,
    cost: { coins: 20000 },
    kind: 'cold',
    season: 3,
  },
  {
    id: 'dipped',
    name: 'Dipped strawberries',
    uses: 'fruit',
    base: 61,
    cook: 3,
    lv: 18,
    cost: { coins: 27000 },
    kind: 'cold',
    season: 2,
  },
  {
    id: 'parfait',
    name: 'Lighthouse parfait',
    uses: 'fruit',
    base: 68,
    cook: 4,
    lv: 20,
    cost: { coins: 37000 },
    kind: 'cold',
  },
  {
    id: 'croissant',
    name: 'Golden croissants',
    uses: 'ground',
    base: 75,
    cook: 3.8,
    lv: 22,
    cost: { coins: 51000 },
    kind: 'baked',
  },
  {
    id: 'skewers',
    name: 'Prawn skewers',
    uses: 'fish',
    base: 79,
    cook: 3.4,
    lv: 24,
    need: 'finlo',
    cost: { coins: 61000 },
    kind: 'warm',
  },
  {
    id: 'dumpling',
    name: 'Moon dumplings',
    uses: 'fish',
    base: 85,
    cook: 3.8,
    lv: 26,
    need: 'finlo',
    cost: { coins: 78000 },
    kind: 'warm',
  },
  {
    id: 'lobster',
    name: 'Lobster supper',
    uses: 'fish',
    base: 95,
    cook: 3.8,
    lv: 29,
    need: 'finlo',
    cost: { coins: 93000 },
    kind: 'warm',
  },
  {
    id: 'star',
    name: 'Star jelly',
    uses: 'shell',
    base: 105,
    cook: 3.4,
    lv: 32,
    cost: { coins: 110000 },
    kind: 'cold',
  },
  {
    id: 'cake',
    name: 'Sunrise cake',
    uses: 'fruit',
    base: 115,
    cook: 4,
    lv: 35,
    cost: { coins: 121000 },
    kind: 'baked',
  },
];

// What makes which dish; everything else is cooked on a stove. And what you call it
const KIT_OF = {
    coffee: 'kettle', tea: 'kettle', biscuit: 'jar', shell: 'jar', toast: 'toaster', waffle: 'toaster',
    pie: 'oven', pizza: 'oven', cupcake: 'oven', cake: 'oven', croissant: 'oven', crab: 'oven', crumble: 'oven', buns: 'oven',
    lemonade: 'blender', smoothie: 'blender', blossom: 'blender',
    icecream: 'icer', peach: 'icer', parfait: 'icer', star: 'icer', trifle: 'icer', float: 'icer', cocoa: 'coffee', latte: 'coffee',
  },
  KIT_NAMES = { kettle: 'kettle', jar: 'biscuit jar', toaster: 'toaster', stove: 'stove', oven: 'oven', blender: 'blender', icer: 'ice cream machine', coffee: 'coffee machine' },
  kitOf = (dish) => KIT_OF[dish] || 'stove';
const UPGRADES = [
  { id: 'table2', name: 'Second table', note: '', lv: 1, cost: { coins: 45 }, table: 1 },
  { id: 'table3', name: 'Third table', note: '', lv: 5, cost: { coins: 560 }, table: 1 },
  { id: 'boxes', name: 'Flower boxes', note: 'Bees approve.', lv: 3, cost: { coins: 130 }, charm: 1 },
  // What makes the food (kitchen.js). Each takes one place on the counter and makes one dish at a time; two of a kind make two.
  // quick: how long a dish takes; gold: how many seconds longer it stays golden.
  { id: 'kettle1', name: 'Round kettle', note: 'For coffee and tea', lv: 3, cost: { coins: 90 }, kit: 'kettle', make: 1 },
  { id: 'kettle2', name: 'Swan kettle', note: 'Boils faster', lv: 8, cost: { coins: 1400 }, kit: 'kettle', make: 2, quick: 0.85, gold: 0.5 },
  { id: 'kettle3', name: 'Whale kettle', note: 'The fastest kettle', lv: 16, cost: { coins: 10000 }, kit: 'kettle', make: 3, quick: 0.68, gold: 1.2 },
  { id: 'jar1', name: 'Biscuit jar', note: 'For biscuits and madeleines', lv: 3, cost: { coins: 80 }, kit: 'jar', make: 1 },
  { id: 'jar2', name: 'Bear jar', note: 'Hands them out faster', lv: 7, cost: { coins: 1100 }, kit: 'jar', make: 2, quick: 0.85, gold: 0.5 },
  { id: 'jar3', name: 'Toadstool jar', note: 'The fastest jar', lv: 15, cost: { coins: 9000 }, kit: 'jar', make: 3, quick: 0.68, gold: 1.2 },
  { id: 'toaster1', name: 'Smiling toaster', note: 'For toast and waffles', lv: 2, cost: { coins: 70 }, kit: 'toaster', make: 1 },
  { id: 'toaster2', name: 'Loaf toaster', note: 'Toasts faster', lv: 9, cost: { coins: 2100 }, kit: 'toaster', make: 2, quick: 0.85, gold: 0.5 },
  { id: 'toaster3', name: 'Rabbit toaster', note: 'The fastest toaster', lv: 18, cost: { coins: 12500 }, kit: 'toaster', make: 3, quick: 0.68, gold: 1.2 },
  { id: 'stove1', name: 'Camp stove', note: 'For popcorn, soup and more', lv: 3, cost: { coins: 160 }, kit: 'stove', make: 1 },
  { id: 'stove2', name: 'Iron stove', note: 'Food burns a little later', lv: 6, cost: { coins: 700 }, kit: 'stove', make: 2, gold: 0.3 },
  { id: 'stove3', name: 'Copper range', note: 'Cooks faster', lv: 9, cost: { coins: 2400 }, kit: 'stove', make: 3, quick: 0.9, gold: 0.4 },
  { id: 'oven1', name: 'Little oven', note: 'For pies, pizza and cakes', lv: 4, cost: { coins: 320 }, kit: 'oven', make: 1 },
  { id: 'oven2', name: 'Brick oven', note: 'Bakes faster', lv: 11, cost: { coins: 4200 }, kit: 'oven', make: 2, quick: 0.85, gold: 0.5 },
  { id: 'oven3', name: 'Dragon oven', note: 'The fastest oven', lv: 20, cost: { coins: 18000 }, kit: 'oven', make: 3, quick: 0.68, gold: 1.2 },
  { id: 'blender1', name: 'Blender', note: 'For lemonade and smoothies', lv: 5, cost: { coins: 520 }, kit: 'blender', make: 1 },
  { id: 'blender2', name: 'Cactus blender', note: 'Whirls faster', lv: 12, cost: { coins: 5200 }, kit: 'blender', make: 2, quick: 0.85, gold: 0.5 },
  { id: 'blender3', name: 'Rocket blender', note: 'The fastest blender', lv: 22, cost: { coins: 25000 }, kit: 'blender', make: 3, quick: 0.68, gold: 1.2 },
  { id: 'icer1', name: 'Ice cream machine', note: 'For ice cream and cold sweets', lv: 6, cost: { coins: 850 }, kit: 'icer', make: 1 },
  { id: 'icer2', name: 'Penguin machine', note: 'Swirls faster', lv: 14, cost: { coins: 9500 }, kit: 'icer', make: 2, quick: 0.85, gold: 0.5 },
  { id: 'icer3', name: 'Cloud machine', note: 'The fastest swirls', lv: 24, cost: { coins: 34000 }, kit: 'icer', make: 3, quick: 0.68, gold: 1.2 },
  { id: 'coffee1', name: 'Coffee machine', note: 'For cocoa and lattes', lv: 7, cost: { coins: 1250 }, kit: 'coffee', make: 1 },
  { id: 'coffee2', name: 'Copper machine', note: 'Foams faster', lv: 13, cost: { coins: 7400 }, kit: 'coffee', make: 2, quick: 0.85, gold: 0.5 },
  { id: 'coffee3', name: 'Robot barista', note: 'The fastest foam', lv: 26, cost: { coins: 44000 }, kit: 'coffee', make: 3, quick: 0.68, gold: 1.2 },
  { id: 'awning', name: 'Striped awning', note: 'Stripes help everything.', lv: 5, cost: { coins: 510 }, charm: 1 },
  { id: 'room2', name: 'Bigger cafe', note: '', lv: 7, cost: { coins: 1150 }, room: 1 },
  {
    id: 'lanterns',
    name: 'Lanterns',
    note: 'Somebody may follow the light.',
    lv: 8, cost: { coins: 1700 },
    charm: 1,
  },
  {
    id: 'gram',
    name: 'Old gramophone',
    note: 'Sea songs. Visitors come sooner.',
    lv: 10, cost: { coins: 3200 },
    charm: 1,
    fast: 1,
  },
  { id: 'room3', name: 'Grand cafe', note: '', lv: 14, cost: { coins: 8900 }, room: 2 },
  {
    id: 'jetty',
    name: 'Wooden jetty',
    note: 'For arriving by water.',
    lv: 14, cost: { coins: 8900 },
    charm: 1,
    fast: 1,
  },
  { id: 'stove4', name: 'Enamel range', note: 'Faster, and burns later', lv: 12, cost: { coins: 5600 }, kit: 'stove', make: 4, quick: 0.82, gold: 0.6 },
  { id: 'stove5', name: 'Brass range', note: 'Even faster', lv: 21, cost: { coins: 32000 }, kit: 'stove', make: 5, quick: 0.72, gold: 1 },
  { id: 'stove6', name: 'Firefly range', note: 'The fastest in the land', lv: 31, cost: { coins: 135000 }, kit: 'stove', make: 6, quick: 0.62, gold: 1.4 },
  { id: 'roof', name: 'Rooftop garden', note: 'Flowers up top.', lv: 20, cost: { coins: 29000 }, charm: 1 },
  { id: 'room4', name: 'Palace of a cafe', note: '', lv: 23, cost: { coins: 48500 }, room: 3 },
  { id: 'tower', name: 'Upstairs tearoom', note: 'Best view in the cove.', lv: 28, cost: { coins: 105000 }, charm: 2 },
  { id: 'glass', name: 'Glasshouse', note: 'Lemons in winter!', lv: 36, cost: { coins: 206000 }, charm: 2 },
  { id: 'table4', name: 'Fourth table', note: '', lv: 8, cost: { coins: 1900 }, table: 1 },
  { id: 'table5', name: 'Fifth table', note: '', lv: 10, cost: { coins: 3000 }, table: 1 },
  { id: 'table6', name: 'Sixth table', note: '', lv: 12, cost: { coins: 5200 }, table: 1 },
  // the front of the cafe is bare until you lay a terrace; it takes two pairs of helping hands to serve out there too
  { id: 'terrace', name: 'Terrace', note: 'Serve food outside too.', lv: 11, cost: { coins: 4000 }, crew: 2 },
  { id: 'otable1', name: 'Garden table', note: '', lv: 11, cost: { coins: 1800 }, table: 1, out: 1, needs: 'terrace' },
  { id: 'otable2', name: 'Second garden table', note: '', lv: 14, cost: { coins: 6000 }, table: 1, out: 1, needs: 'terrace' },
  { id: 'otable3', name: 'Third garden table', note: '', lv: 19, cost: { coins: 18000 }, table: 1, out: 1, needs: 'terrace' },
  { id: 'otable4', name: 'Fourth garden table', note: '', lv: 25, cost: { coins: 42000 }, table: 1, out: 1, needs: 'terrace' },
  { id: 'table7', name: 'Seventh table', note: '', lv: 13, cost: { coins: 6800 }, table: 1, needs: 'room2' },
  { id: 'table8', name: 'Eighth table', note: '', lv: 15, cost: { coins: 9800 }, table: 1, needs: 'room2' },
  { id: 'table9', name: 'Ninth table', note: '', lv: 17, cost: { coins: 14500 }, table: 1, needs: 'room2' },
  { id: 'table10', name: 'Tenth table', note: '', lv: 18, cost: { coins: 18000 }, table: 1, needs: 'room2' },
  { id: 'table11', name: 'Eleventh table', note: '', lv: 20, cost: { coins: 24000 }, table: 1, needs: 'room3' },
  { id: 'table12', name: 'Twelfth table', note: '', lv: 21, cost: { coins: 29000 }, table: 1, needs: 'room3' },
  { id: 'table13', name: 'Thirteenth table', note: '', lv: 23, cost: { coins: 38000 }, table: 1, needs: 'room3' },
  { id: 'table14', name: 'Fourteenth table', note: '', lv: 24, cost: { coins: 45000 }, table: 1, needs: 'room3' },
  { id: 'table15', name: 'Fifteenth table', note: '', lv: 26, cost: { coins: 58000 }, table: 1, needs: 'room4' },
  { id: 'table16', name: 'Sixteenth table', note: '', lv: 28, cost: { coins: 74000 }, table: 1, needs: 'room4' },
  { id: 'table17', name: 'Seventeenth table', note: '', lv: 29, cost: { coins: 85000 }, table: 1, needs: 'room4' },
  { id: 'table18', name: 'Eighteenth table', note: '', lv: 31, cost: { coins: 104000 }, table: 1, needs: 'room4' },
  { id: 'table19', name: 'Nineteenth table', note: '', lv: 33, cost: { coins: 128000 }, table: 1, needs: 'room4' },
  { id: 'table20', name: 'Twentieth table', note: '', lv: 35, cost: { coins: 155000 }, table: 1, needs: 'room4' },
];
// What helpers say when they go out for a break, and when they come back in. How many breaks a day: by stars, see game.js
const BREAKS = {
  pip: ['My little paws need a rest!', 'I am back, and only slightly late!'],
  dot: ['The packet says to rest for five minutes.', 'Rested as instructed. What burns next?'],
  otto: ['Even I need two hands for my tea.', 'Right then, pile the plates on me.'],
  saffron: ['I step out now. Touch nothing on my stove.', 'The sea air has given me an idea.'],
  august: ['A short pause keeps a waiter graceful.', 'Thank you for minding my tables.'],
  mop: ['I think I saw a crumb outside!', 'It was a pebble. Back to the floor!'],
  suds: ['My bubbles are all used up for now.', 'Fresh water, fresh bubbles, here I go!'],
  basil: ['A soup is best left alone a while.', 'Did the soup ask about me?'],
};
// Staff: hiring is free; `wage` is paid every day they work, at bedtime. lesson: what training costs is reckoned from this. Skill runs from 1 to 5 stars. role: run = carries orders out, cook = starts orders, keep = minds the cafe while you are away.
const ROLES = {
  run: ['Server', 'Carries orders.'],
  cook: ['Cook', 'Cooks orders.'],
  clean: ['Cleaner', 'Scrubs tables and floor.'],
  keep: ['Night keeper', 'Earns while you’re away.'],
};
const STAFF = [
  {
    id: 'pip',
    name: 'Pip',
    role: 'run',
    skill: 1,
    lv: 5,
    cost: {}, lesson: 610, wage: 45,
    note: 'Wrote “tray” on his tray.',
    look: { sp: 'hedgehog', col: '#e9c79f', acc: 'apron', ac: '#e8566f' },
  },
  {
    id: 'dot',
    name: 'Dot',
    role: 'cook',
    skill: 1,
    lv: 9,
    cost: {}, lesson: 2500, wage: 90,
    note: 'Reads packets. Very well.',
    look: { sp: 'mouse', col: '#c9c3d4', acc: 'chef', ac: '#ffffff' },
  },
  {
    id: 'fern',
    name: 'Fern',
    role: 'keep',
    skill: 2,
    lv: 12,
    cost: {}, lesson: 5200, wage: 150,
    note: 'Sleeps one eye open.',
    look: { sp: 'frog', col: '#93c96b', acc: 'straw', ac: '#f1cf6b' },
  },
  {
    id: 'otto',
    name: 'Otto',
    role: 'run',
    skill: 3,
    lv: 18,
    cost: {}, lesson: 21500, wage: 360,
    note: 'Nine cups. No hands left.',
    look: { sp: 'otter', col: '#a9785a', acc: 'scarf', ac: '#ffb52e' },
  },
  {
    id: 'saffron',
    name: 'Saffron',
    role: 'cook',
    skill: 4,
    lv: 25,
    cost: {}, lesson: 69000, wage: 700,
    note: 'City trained. Sea trained better.',
    look: { sp: 'fox', col: '#ee8a4a', acc: 'chef', ac: '#ffffff' },
  },
  {
    id: 'august',
    name: 'August',
    role: 'run',
    skill: 5,
    lv: 31,
    cost: {}, lesson: 165000, wage: 1600,
    note: 'Forty years. Never spilled.',
    look: { sp: 'bear', col: '#b98563', acc: 'bow', ac: '#38455f' },
  },
  {
    id: 'mop',
    name: 'Moppet',
    role: 'clean',
    skill: 1,
    lv: 7,
    cost: {}, lesson: 1100, wage: 70,
    note: 'Finds one more crumb.',
    look: { sp: 'rabbit', col: '#f6ead9', acc: 'apron', ac: '#7fc4c8' },
  },
  {
    id: 'suds',
    name: 'Suds',
    role: 'clean',
    skill: 3,
    lv: 20,
    cost: {}, lesson: 27000, wage: 420,
    note: 'Leaves a smell of lemons.',
    look: { sp: 'otter', col: '#c9a58a', acc: 'apron', ac: '#ffd24d' },
  },
  {
    id: 'basil',
    name: 'Barley',
    role: 'cook',
    skill: 2,
    lv: 16,
    cost: {}, lesson: 13500, wage: 280,
    note: 'Named after the soup.',
    look: { sp: 'bear', col: '#b98563', acc: 'chef', ac: '#ffffff' },
  },
];
// Clothes are only for looks: wear what you like.
const CLOTHES = [
  { id: 'kerchief', slot: 'hat', name: 'Spotted kerchief', cost: 0 },
  { id: 'beret', slot: 'hat', name: 'Berry beret', lv: 3, cost: { coins: 110 }, s: 0 },
  { id: 'bobble', slot: 'hat', name: 'Bobble hat', lv: 7, cost: { coins: 870 }, s: 1 },
  { id: 'crown', slot: 'hat', name: 'Blossom crown', lv: 15, cost: { coins: 9300 }, s: 2 },
  { id: 'straw', slot: 'hat', name: 'Straw hat', lv: 21, cost: { coins: 27000 }, s: 3 },
  { id: 'captain', slot: 'hat', name: 'Captain’s cap', cost: 0, story: 'bram', note: 'A gift from Bram.' },
  { id: 'teal', slot: 'top', name: 'Work apron', cost: 0 },
  { id: 'jumper', slot: 'top', name: 'Harvest jumper', lv: 6, cost: { coins: 600 }, s: 0 },
  { id: 'coat', slot: 'top', name: 'Snowday coat', lv: 11, cost: { coins: 3400 }, s: 1 },
  { id: 'dress', slot: 'top', name: 'Petal smock', lv: 19, cost: { coins: 19500 }, s: 2 },
  { id: 'sailor', slot: 'top', name: 'Sailor stripes', lv: 32, cost: { coins: 145000 }, s: 3 },
  { id: 'moon', slot: 'top', name: 'Moonlight robe', lv: 38, cost: { coins: 206000 }, night: 1, note: 'Best after dark.' },
  // sets, a few pieces each; models are in clothes.js. Shoes, back and face may stay empty.
  { id: 'specs', slot: 'face', name: 'Round glasses', lv: 2, cost: { coins: 45 } },
  { id: 'ribbon', slot: 'hat', name: 'Picnic bow', lv: 4, cost: { coins: 120 } },
  { id: 'sandals', slot: 'feet', name: 'Daisy sandals', lv: 5, cost: { coins: 210 } },
  { id: 'picnicdress', slot: 'top', name: 'Picnic dress', lv: 8, cost: { coins: 950 } },
  { id: 'hamper', slot: 'back', name: 'Picnic hamper', lv: 9, cost: { coins: 1200 } },
  { id: 'heartspecs', slot: 'face', name: 'Heart glasses', lv: 10, cost: { coins: 1300 } },
  { id: 'clogs', slot: 'feet', name: 'Baker’s clogs', lv: 3, cost: { coins: 60 } },
  { id: 'bakerhat', slot: 'hat', name: 'Baker’s hat', lv: 5, cost: { coins: 240 } },
  { id: 'bakercoat', slot: 'top', name: 'Baker’s jacket', lv: 7, cost: { coins: 620 } },
  { id: 'breadbag', slot: 'back', name: 'Bread basket', lv: 8, cost: { coins: 800 } },
  { id: 'wellies', slot: 'feet', name: 'Green wellies', lv: 6, cost: { coins: 330 } },
  { id: 'dungarees', slot: 'top', name: 'Garden dungarees', lv: 9, cost: { coins: 1100 } },
  { id: 'pothat', slot: 'hat', name: 'Flowerpot hat', lv: 11, cost: { coins: 1700 } },
  { id: 'antennae', slot: 'hat', name: 'Bee feelers', lv: 12, cost: { coins: 1900 } },
  { id: 'beetop', slot: 'top', name: 'Bee jumper', lv: 13, cost: { coins: 3300 } },
  { id: 'beewings', slot: 'back', name: 'Bee wings', lv: 14, cost: { coins: 4600 } },
  { id: 'earmuffs', slot: 'hat', name: 'Snowball muffs', lv: 13, cost: { coins: 2600 } },
  { id: 'longscarf', slot: 'face', name: 'Long scarf', lv: 14, cost: { coins: 3400 } },
  { id: 'snowboots', slot: 'feet', name: 'Snow boots', lv: 15, cost: { coins: 4200 } },
  { id: 'nordic', slot: 'top', name: 'Snowflake jumper', lv: 16, cost: { coins: 6500 } },
  { id: 'bunnies', slot: 'feet', name: 'Bunny slippers', lv: 17, cost: { coins: 6800 } },
  { id: 'tache', slot: 'face', name: 'False moustache', lv: 16, cost: { coins: 4000 } },
  { id: 'brogues', slot: 'feet', name: 'Detective shoes', lv: 18, cost: { coins: 7500 } },
  { id: 'deerstalker', slot: 'hat', name: 'Detective hat', lv: 20, cost: { coins: 11500 } },
  { id: 'satchel', slot: 'back', name: 'Clue satchel', lv: 21, cost: { coins: 13500 } },
  { id: 'trench', slot: 'top', name: 'Detective coat', lv: 22, cost: { coins: 19000 } },
  { id: 'snorkel', slot: 'face', name: 'Snorkel', lv: 22, cost: { coins: 13000 } },
  { id: 'flippers', slot: 'feet', name: 'Flippers', lv: 23, cost: { coins: 17000 } },
  { id: 'octohat', slot: 'hat', name: 'Octopus hat', lv: 25, cost: { coins: 27000 } },
  { id: 'turtleshell', slot: 'back', name: 'Turtle shell', lv: 26, cost: { coins: 31000 } },
  { id: 'mushhat', slot: 'hat', name: 'Toadstool hat', lv: 27, cost: { coins: 34000 } },
  { id: 'leaftunic', slot: 'top', name: 'Leaf tunic', lv: 28, cost: { coins: 45000 } },
  { id: 'leafcape', slot: 'back', name: 'Autumn cape', lv: 30, cost: { coins: 52000 } },
  { id: 'moonboots', slot: 'feet', name: 'Moon boots', lv: 31, cost: { coins: 48000 } },
  { id: 'starspecs', slot: 'face', name: 'Star glasses', lv: 33, cost: { coins: 50000 } },
  { id: 'starhat', slot: 'hat', name: 'Stargazer hat', lv: 35, cost: { coins: 85000 } },
  { id: 'starcape', slot: 'back', name: 'Night sky cape', lv: 37, cost: { coins: 115000 } },
  // the fisherman's set: prizes, never for sale
  { id: 'fishhat', slot: 'hat', name: 'Sou’wester', cost: 0, story: 'fishing' },
  { id: 'granapron', slot: 'top', name: 'Uncle Zak’s apron', cost: 0, story: 'gran' },
  { id: 'fishcoat', slot: 'top', name: 'Oilskin coat', cost: 0, story: 'fishing' },
  { id: 'fishboots', slot: 'feet', name: 'Sea boots', cost: 0, story: 'fishing' },
  { id: 'fishbag', slot: 'back', name: 'Fishing creel', cost: 0, story: 'fishing' },
];
// Tables and chairs come as sets: every table in the cafe looks alike, and so does every chair. Models are in furnish.js.
// Penny's bank: what a piggy bank holds and costs. RATE of it grows on every real day, for DAYS days at most until you look in again.
const BANK = { RATE: 0.1, DAYS: 3, START: 50 };
const PIGS = [
  { id: 'clay', name: 'Clay pig', cap: 2000 },
  { id: 'china', name: 'China pig', cap: 10000, lv: 13, cost: { coins: 1500 } },
  { id: 'silver', name: 'Silver pig', cap: 40000, lv: 19, cost: { coins: 8000 } },
  { id: 'golden', name: 'Golden pig', cap: 150000, lv: 27, cost: { coins: 40000 } },
];
const TABLES = [
  { id: 'pine', name: 'Pine tables', cost: 0 },
  { id: 'cream', name: 'Cream tables', lv: 4, cost: { coins: 240 } },
  { id: 'drift', name: 'Driftwood tables', lv: 9, cost: { coins: 1200 } },
  { id: 'tile', name: 'Mosaic tables', lv: 14, cost: { coins: 5600 } },
  { id: 'shell', name: 'Shell tables', lv: 20, cost: { coins: 21000 } },
  { id: 'moon', name: 'Starry tables', lv: 28, cost: { coins: 76000 } },
];
const CHAIRS = [
  { id: 'pine', name: 'Pine chairs', cost: 0 },
  { id: 'ladder', name: 'Teal chairs', lv: 3, cost: { coins: 120 } },
  { id: 'stool', name: 'Toadstools', lv: 7, cost: { coins: 620 } },
  { id: 'wicker', name: 'Wicker chairs', lv: 12, cost: { coins: 3400 } },
  { id: 'shell', name: 'Shell chairs', lv: 18, cost: { coins: 13000 } },
  { id: 'velvet', name: 'Velvet armchairs', lv: 25, cost: { coins: 52000 } },
];
// Bigger tables take the place of one you have. Each one more costs `more` times as much.
const SEATS = [
  { n: 2, name: 'Table for two', lv: 7, cost: 1050, more: 1.75 },
  { n: 4, name: 'Table for four', lv: 13, cost: 7600, more: 1.8 },
];
const CLOTHS = [
  { id: 'none', name: 'Bare wood', cost: 0 },
  { id: 'plain', name: 'White linen', lv: 2, cost: { coins: 40 } },
  { id: 'gingham', name: 'Red gingham', lv: 5, cost: { coins: 340 } },
  { id: 'sea', name: 'Sea waves', lv: 13, cost: { coins: 4600 } },
  { id: 'moss', name: 'Meadow green', lv: 22, cost: { coins: 29500 } },
  { id: 'moon', name: 'Night sky', lv: 33, cost: { coins: 130000 } },
];

// Inside the cafe. a, b: the two tones; wood: the boards below; m, c: a small motif and its colour.
const WALLS = [
  { id: 'cream', name: 'Butter cream', a: '#fff0cf', b: '#fbe4b8', wood: '#8fc0b4', cost: 0 },
  { id: 'mint', name: 'Mint leaves', a: '#d8efdc', b: '#c8e6d0', wood: '#fff3dc', m: 'leaf', c: '#6fae86', lv: 4, cost: { coins: 260 } },
  { id: 'rose', name: 'Rose garden', a: '#ffe3e0', b: '#ffd3d3', wood: '#c97a78', m: 'bloom', c: '#ee7f95', lv: 8, cost: { coins: 1300 } },
  { id: 'tide', name: 'Little fish', a: '#cfe8f2', b: '#bcdcec', wood: '#4f86a6', m: 'fish', c: '#ff9d6b', lv: 14, cost: { coins: 6800 } },
  { id: 'plum', name: 'Plum dots', a: '#cdb7dc', b: '#bfa6d2', wood: '#7a5a8c', m: 'dot', c: '#ffe9b8', lv: 22, cost: { coins: 34000 } },
  { id: 'forest', name: 'Deep forest', a: '#4f7a68', b: '#46705f', wood: '#a9714f', m: 'leaf', c: '#a8cf8c', lv: 30, cost: { coins: 118000 } },
];
const FLOORS = [
  { id: 'oak', name: 'Old oak', kind: 'plank', a: '#dcae7e', b: '#c6905f', cost: 0 },
  { id: 'honey', name: 'Honey pine', kind: 'plank', a: '#f3cf95', b: '#e6b873', lv: 6, cost: { coins: 520 } },
  { id: 'tea', name: 'Tea room tiles', kind: 'check', a: '#fff6e2', b: '#9fcfc6', lv: 12, cost: { coins: 4400 } },
  { id: 'walnut', name: 'Dark walnut', kind: 'plank', a: '#8f5f49', b: '#764a3a', lv: 18, cost: { coins: 17000 } },
  { id: 'berry', name: 'Strawberry tiles', kind: 'check', a: '#fff3ea', b: '#f2a3a0', lv: 26, cost: { coins: 78000 } },
];

// Things to put up inside the cafe, one of each; models are in decor.js, you place them yourself (decorate.js).
// charm: what the cafe earns more once it is yours (all of them together: about half as much again). on: where it goes. w, d: the floor it takes; low, top: how far a wall piece hangs below and above its middle.
// Only for your own house (homeware.js). kind: exactly one of these always stands there. lv 0: yours from the start.
const HOMEWARE = [
  { id: 'hbed', name: 'Pine bed', lv: 0, on: 'floor', w: 1.62, d: 2.42, kind: 'bed' },
  { id: 'hward', name: 'Wardrobe', lv: 0, on: 'floor', w: 1.44, d: 0.72, kind: 'ward' },
  { id: 'hfire', name: 'Stone hearth', lv: 0, on: 'floor', w: 2.06, d: 0.76 },
  { id: 'hchair', name: 'Reading chair', lv: 0, on: 'floor', w: 1.16, d: 0.9 },
  { id: 'hlamp', name: 'Floor lamp', lv: 0, on: 'floor', w: 0.54, d: 0.54 },
  { id: 'hrug', name: 'Flower rug', lv: 0, on: 'rug', w: 4.2, d: 2.7 },
  { id: 'hnight', name: 'Bedside table', lv: 3, cost: { coins: 90 }, on: 'floor', w: 0.6, d: 0.54 },
  { id: 'hcoat', name: 'Coat stand', lv: 4, cost: { coins: 150 }, on: 'floor', w: 0.6, d: 0.6 },
  { id: 'htable', name: 'Breakfast table', lv: 5, cost: { coins: 280 }, on: 'floor', w: 1.95, d: 1.04 },
  { id: 'htoy', name: 'Toy box', lv: 6, cost: { coins: 360 }, on: 'floor', w: 1.02, d: 0.66 },
  { id: 'hdesk', name: 'Writing desk', lv: 7, cost: { coins: 520 }, on: 'floor', w: 1.4, d: 0.68 },
  { id: 'hboat', name: 'Rowing boat bed', lv: 8, cost: { coins: 1200 }, on: 'floor', w: 1.75, d: 2.46, kind: 'bed' },
  { id: 'heasel', name: 'Easel', lv: 9, cost: { coins: 800 }, on: 'floor', w: 0.8, d: 0.66 },
  { id: 'hdress', name: 'Dressing table', lv: 10, cost: { coins: 1300 }, on: 'floor', w: 1.14, d: 1.1 },
  { id: 'hkitchen', name: 'Little kitchen', lv: 11, cost: { coins: 2100 }, on: 'floor', w: 1.9, d: 0.7 },
  { id: 'hrecord', name: 'Record player', lv: 13, cost: { coins: 2700 }, on: 'floor', w: 0.94, d: 0.6 },
  { id: 'hcanopy', name: 'Canopy bed', lv: 15, cost: { coins: 5600 }, on: 'floor', w: 1.72, d: 2.42, kind: 'bed' },
  { id: 'htub', name: 'Bathtub', lv: 16, cost: { coins: 5200 }, on: 'floor', w: 1.8, d: 1 },
  { id: 'hmoon', name: 'Cloud bed', lv: 24, cost: { coins: 26000 }, on: 'floor', w: 1.95, d: 2.5, kind: 'bed' },
];
// your house by size: [width, depth]; each step is built by Burl
const NESTS = [
  { size: [9.8, 7.4] },
  { id: 'nest2', name: 'Bigger house', lv: 9, cost: { coins: 2400 }, size: [12, 8.6] },
  { id: 'nest3', name: 'Grand house', lv: 18, cost: { coins: 15000 }, size: [14.4, 9.8] },
];
const DECOR = [
  { id: 'fern', name: 'Potted fern', lv: 2, cost: { coins: 30 }, charm: 0.01, on: 'floor', w: 0.7, d: 0.7 },
  { id: 'seapic', name: 'Little sea picture', lv: 3, cost: { coins: 55 }, charm: 0.01, on: 'wall', w: 0.9, d: 0.2, low: 0.32, top: 0.32 },
  { id: 'bunting', name: 'Paper bunting', lv: 3, cost: { coins: 70 }, charm: 0.01, on: 'wall', w: 1.3, d: 0.2, low: 0.2, top: 0.2 },
  { id: 'rugleaf', name: 'Leaf rug', lv: 4, cost: { coins: 110 }, charm: 0.01, on: 'rug', w: 2, d: 1.3 },
  { id: 'sconce', name: 'Wall lantern', lv: 5, cost: { coins: 160 }, charm: 0.01, on: 'wall', w: 0.4, d: 0.2, low: 0.2, top: 0.3 },
  { id: 'rugrun', name: 'Striped runner', lv: 6, cost: { coins: 290 }, charm: 0.01, on: 'rug', w: 2.7, d: 1 },
  { id: 'lamp', name: 'Reading lamp', lv: 7, cost: { coins: 420 }, charm: 0.01, on: 'floor', w: 0.65, d: 0.65 },
  { id: 'plates', name: 'Painted plates', lv: 8, cost: { coins: 600 }, charm: 0.01, on: 'wall', w: 1.1, d: 0.2, low: 0.3, top: 0.42 },
  { id: 'season', name: 'Season corner', lv: 9, cost: { coins: 900 }, charm: 0.01, on: 'floor', w: 1, d: 0.8 },
  { id: 'ivy', name: 'Trailing ivy', lv: 10, cost: { coins: 1100 }, charm: 0.01, on: 'wall', w: 1.05, d: 0.2, low: 0.42, top: 0.45 },
  { id: 'armchair', name: 'Coral armchair', lv: 7, cost: { coins: 460 }, charm: 0.01, on: 'floor', w: 1, d: 0.95 },
  { id: 'cuckoo', name: 'Cuckoo clock', lv: 11, cost: { coins: 1500 }, charm: 0.01, on: 'wall', w: 0.65, d: 0.2, low: 0.55, top: 0.42 },
  { id: 'cart', name: 'Tea trolley', lv: 12, cost: { coins: 2000 }, charm: 0.01, on: 'floor', w: 0.95, d: 0.55 },
  { id: 'lifering', name: 'Lifebuoy', lv: 13, cost: { coins: 2300 }, charm: 0.01, on: 'wall', w: 0.9, d: 0.2, low: 0.45, top: 0.45 },
  { id: 'bookcase', name: 'Bookcase', lv: 6, cost: { coins: 320 }, charm: 0.01, on: 'floor', w: 1.4, d: 0.5 },
  { id: 'monstera', name: 'Giant leaf plant', lv: 5, cost: { coins: 210 }, charm: 0.01, on: 'floor', w: 1, d: 1 },
  { id: 'tree', name: 'Season tree', lv: 10, cost: { coins: 1350 }, charm: 0.01, on: 'floor', w: 1, d: 1 },
  { id: 'rugcat', name: 'Cat rug', lv: 16, cost: { coins: 4800 }, charm: 0.01, on: 'rug', w: 1.9, d: 1.7 },
  { id: 'mirror', name: 'Sun mirror', lv: 17, cost: { coins: 6000 }, charm: 0.01, on: 'wall', w: 0.95, d: 0.2, low: 0.47, top: 0.47 },
  { id: 'bigclock', name: 'Grandfather clock', lv: 12, cost: { coins: 2200 }, charm: 0.01, on: 'floor', w: 0.65, d: 0.45 },
  { id: 'cakes', name: 'Cake cabinet', lv: 15, cost: { coins: 5200 }, charm: 0.02, on: 'floor', w: 1.2, d: 0.6 },
  { id: 'trophy', name: 'The big one', lv: 20, cost: { coins: 10500 }, charm: 0.01, on: 'wall', w: 1, d: 0.2, low: 0.27, top: 0.27 },
  { id: 'tank', name: 'Fish tank', lv: 9, cost: { coins: 1100 }, charm: 0.02, on: 'floor', w: 1.35, d: 0.55 },
  { id: 'rugfish', name: 'Fish rug', lv: 22, cost: { coins: 14000 }, charm: 0.01, on: 'rug', w: 2.2, d: 1.1 },
  { id: 'fire', name: 'Fireplace', lv: 14, cost: { coins: 4200 }, charm: 0.02, on: 'floor', w: 1.65, d: 0.8 },
  { id: 'piano', name: 'Tea room piano', lv: 16, cost: { coins: 6000 }, charm: 0.01, on: 'floor', w: 1.5, d: 0.75 },
  { id: 'neon', name: 'Glowing cup', lv: 26, cost: { coins: 29000 }, charm: 0.01, on: 'wall', w: 0.95, d: 0.2, low: 0.37, top: 0.37 },
  { id: 'jukebox', name: 'Jukebox', lv: 21, cost: { coins: 17000 }, charm: 0.02, on: 'floor', w: 0.9, d: 0.55 },
  { id: 'rugmoon', name: 'Moon rug', lv: 29, cost: { coins: 42000 }, charm: 0.01, on: 'rug', w: 2.3, d: 2.3 },
  { id: 'moonlamp', name: 'Sleeping moon', lv: 30, cost: { coins: 52000 }, charm: 0.01, on: 'floor', w: 0.9, d: 0.55 },
  { id: 'statue', name: 'Lucky cat', lv: 32, cost: { coins: 72000 }, charm: 0.02, on: 'floor', w: 0.7, d: 0.6 },
  { id: 'fountain', name: 'Little fountain', lv: 34, cost: { coins: 90000 }, charm: 0.01, on: 'floor', w: 1.05, d: 1.05 },
  { id: 'glasswin', name: 'Moonlit window', lv: 36, cost: { coins: 98000 }, charm: 0.01, on: 'wall', w: 0.95, d: 0.2, low: 0.47, top: 0.47 },
  { id: 'scope', name: 'Brass telescope', lv: 38, cost: { coins: 118000 }, charm: 0.01, on: 'floor', w: 0.95, d: 0.95 },
  { id: 'barrels', name: 'Old barrels', lv: 4, cost: { coins: 130 }, charm: 0.01, on: 'floor', w: 1.3, d: 0.85 },
  { id: 'sofa', name: 'Squashy sofa', lv: 5, cost: { coins: 260 }, charm: 0.01, on: 'floor', w: 2, d: 0.95 },
  { id: 'palm', name: 'Tall palm', lv: 6, cost: { coins: 380 }, charm: 0.01, on: 'floor', w: 1.15, d: 1.15 },
  { id: 'cactus', name: 'Cactus garden', lv: 7, cost: { coins: 520 }, charm: 0.01, on: 'floor', w: 1.4, d: 0.7 },
  { id: 'bookwall', name: 'Wall of books', lv: 8, cost: { coins: 900 }, charm: 0.01, on: 'floor', w: 2.3, d: 0.55 },
  { id: 'screen', name: 'Painted screen', lv: 9, cost: { coins: 950 }, charm: 0.01, on: 'floor', w: 1.8, d: 0.5 },
  { id: 'armour', name: 'Suit of armour', lv: 10, cost: { coins: 1700 }, charm: 0.01, on: 'floor', w: 0.85, d: 0.75 },
  { id: 'bear', name: 'Giant teddy bear', lv: 11, cost: { coins: 1900 }, charm: 0.01, on: 'floor', w: 1.3, d: 1.15 },
  { id: 'globe', name: 'Big old globe', lv: 13, cost: { coins: 2900 }, charm: 0.01, on: 'floor', w: 0.95, d: 0.95 },
  { id: 'olivetree', name: 'Olive tree', lv: 14, cost: { coins: 3600 }, charm: 0.01, on: 'floor', w: 1.5, d: 1.5 },
  { id: 'aquarium', name: 'Giant aquarium', lv: 17, cost: { coins: 8800 }, charm: 0.01, on: 'floor', w: 2.5, d: 0.85 },
  { id: 'swing', name: 'Hanging egg chair', lv: 18, cost: { coins: 8200 }, charm: 0.01, on: 'floor', w: 1.25, d: 1.15 },
  { id: 'ship', name: 'Model sailing ship', lv: 19, cost: { coins: 11500 }, charm: 0.01, on: 'floor', w: 1.8, d: 0.65 },
  { id: 'chest', name: 'Treasure chest', lv: 20, cost: { coins: 13500 }, charm: 0.01, on: 'floor', w: 1.35, d: 0.95 },
  { id: 'pond', name: 'Indoor pond', lv: 22, cost: { coins: 21000 }, charm: 0.01, on: 'floor', w: 2.3, d: 1.6 },
  { id: 'kettle', name: 'Giant copper kettle', lv: 26, cost: { coins: 40000 }, charm: 0.01, on: 'floor', w: 1.5, d: 1.3 },
].sort((a, b) => a.lv - b.lv);

// Regulars. `ch` is their story in four small moments: a gesture, a gift picture (moments.js), one clear sentence of 12 words at most, a keepsake sentence.
const REGULARS = [
  {
    id: 'pell',
    name: 'Pell',
    role: 'Postmistress',
    fav: 'shell',
    lv: 1,
    hi: ['Something quick, please! I’ve got nine letters left.', 'I’ve smelled your baking on my round all morning!', 'I have eleven minutes for lunch.'],
    ch: [
      { act: 'look', pic: 'letter', say: 'I found this lost letter in my mailbag.', memo: 'Pell found an old letter with no address.' },
      { act: 'shake', pic: 'damp', say: 'My mum couldn’t deliver it either. Forty years ago!', memo: 'Pell’s mum was the postie before. She never found who it was for.' },
      { act: 'look', pic: 'map', say: 'It must be for that island! It looks asleep.', memo: 'Pell thinks the little island in the bay is alive.' },
      { act: 'cheer', pic: 'daisy', say: 'The island wrote back! It sent me a daisy!', memo: 'Pell delivered the letter at last, and got a flower back.' },
    ],
  },
  {
    id: 'bram',
    name: 'Captain Bram',
    role: 'Retired captain',
    fav: 'tea',
    lv: 2,
    hi: ['A strong tea, please. Lovely place you’ve got.', 'I’ll take the chair with the sea view.', 'Good morning. My usual, please.'],
    ch: [
      { act: 'look', pic: 'clock', say: 'Ten past four. That’s when the ferry bell rang.', memo: 'Bram still stops at ten past four every day.' },
      { act: 'shake', pic: 'fogboat', say: 'We were lost in fog. Then something lifted our boat.', memo: 'Something big in the bay saved Bram’s ferry.' },
      { act: 'bow', pic: 'lantern', say: 'It was the heron who held the light for us.', memo: 'Quill’s lantern guided Bram home all those years.' },
      { act: 'cheer', pic: 'bell', say: 'Ring my old bell. Something out there answers.', memo: 'Bram gave you the bell from his ferry.' },
    ],
  },
  {
    id: 'finlo', // moves in on the third day (S.finlo in game.js), teaches fishing and keeps the bait shop
    name: 'Finlo',
    role: 'Fisherman',
    fav: 'shell',
    lv: 3,
    hi: ['It smells even better in here than on my boat!', 'I’ve just arrived in town, and I’m starving!', 'Have you got room for a wet otter?'],
    ch: [
      { act: 'wave', pic: 'boot', say: 'My first catch was a boot. I kept it.', memo: 'Finlo keeps that boot by his bed.' },
      { act: 'look', pic: 'fogboat', say: 'I followed a humming sound here, through the fog.', memo: 'Finlo found the cove by following a hum in the fog.' },
      { act: 'shake', pic: 'lantern', say: 'My gran fished here at night, by lantern.', memo: 'The bait shop used to be his gran’s hut.' },
      { act: 'cheer', pic: 'map', say: 'I threw the biggest one back. He’s a friend.', memo: 'Finlo has met whoever is sleeping in the bay.' },
    ],
  },
  {
    id: 'thimble',
    name: 'Thimble',
    role: 'Crab in a teapot',
    fav: 'pie',
    lv: 3,
    hi: ['Yes, I live in a teapot. No, there’s no tea in it.', 'It took me all morning to walk here.', 'Careful with my spout, please.'],
    ch: [
      { act: 'wave', pic: 'teapot', say: 'My old shell was so dull. Then I found this teapot!', memo: 'The day he found his teapot.' },
      { act: 'shake', pic: 'chip', say: 'My teapot is getting too small for me.', memo: 'Thimble has outgrown the teapot he lives in.' },
      { act: 'look', pic: 'boot', say: 'I tried living in a boot. Somebody was already home.', memo: 'Thimble is looking for a bigger home.' },
      { act: 'dance', pic: 'potdaisy', say: 'I’ve got a bigger teapot now! Keep my old one!', memo: 'Thimble’s old teapot lives on your shelf now.' },
    ],
  },
  {
    id: 'nim',
    name: 'Nim',
    role: 'Small rain',
    fav: 'chowder',
    lv: 6,
    hi: ['Sorry about the puddle. I’ll mop it up.', 'Hello! Is it all right if I come inside?', 'I tried not to rain on the way here.'],
    ch: [
      { act: 'look', pic: 'umbrella', say: 'Oh! You can see me? Most people just see rain.', memo: 'Nim was happy that somebody noticed him.' },
      { act: 'shake', pic: 'cake', say: 'I came to a birthday party. Everyone ran inside.', memo: 'Nim only wanted to say happy birthday.' },
      { act: 'look', pic: 'colours', say: 'Juniper says rain makes all the colours brighter.', memo: 'Juniper stayed out in the rain to play with Nim.' },
      { act: 'cheer', pic: 'rainbow', say: 'I made you a rainbow. It’s my first one!', memo: 'Nim made his first rainbow, just for you.' },
    ],
  },
  {
    id: 'rory',
    name: 'Rory',
    role: 'Singer with a guitar',
    fav: 'toast',
    lv: 12,
    hi: ['Hello, hat! Or are you a lamp? I can’t see.', 'I wrote a song about your door. It opens slowly.', 'Have you got a word that rhymes with porridge?'],
    ch: [
      { act: 'strum', pic: 'guitar', say: 'This guitar was my grandad’s. He used it as a boat.', memo: 'Rory’s guitar has been to sea. It still smells of salt.' },
      { act: 'look', pic: 'cows', say: 'I’ve only ever sung to sheep. They never clap.', memo: 'Rory used to sing to sheep. One of them hummed.' },
      { act: 'cheer', pic: 'clap', say: 'Somebody clapped! I couldn’t see who. Was it you?', memo: 'You were the first person who ever clapped for Rory.' },
      { act: 'shy', pic: 'fringe', say: 'I pinned my fringe up. So that’s what you look like!', memo: 'Rory pinned up his fringe, just once, to see his friend.' },
    ],
  },
  {
    id: 'juniper',
    name: 'Juniper',
    role: 'Kite maker, nine',
    fav: 'peach',
    lv: 13,
    hi: ['I’m nine and a HALF, actually.', 'My kite went higher than the lighthouse today!', 'I’m so hungry I could eat a whole pie!'],
    ch: [
      { act: 'wave', pic: 'kite', say: 'I’ve made forty-one kites! This is number forty-two!', memo: 'Juniper names and numbers every kite.' },
      { act: 'look', pic: 'kitetree', say: 'The tree gave my kite back, all by itself!', memo: 'A tree let go of Juniper’s stuck kite.' },
      { act: 'shake', pic: 'notebook', say: 'There was no wind, but all the trees leaned over!', memo: 'Juniper thinks something under the bay is moving.' },
      { act: 'cheer', pic: 'photo', say: 'Look at my photo! The island has an EYELASH!', memo: 'Juniper’s photo proves the island is alive.' },
    ],
  },
  {
    id: 'marlo',
    name: 'Marlo',
    role: 'Seal, concertina',
    fav: 'toast',
    lv: 15,
    hi: ['Good day! I’m Marlo, the famous musician.', 'I’ll pay you in coins, and one song.', 'Any requests? I know ninety-nine songs!'],
    ch: [
      { act: 'bow', pic: 'concertina', say: 'I’ve played at weddings, on boats, and now here!', memo: 'Marlo has played his concertina all over the coast.' },
      { act: 'look', pic: 'moontune', say: 'The bay hums a tune at night. I learned it there.', memo: 'Marlo’s best tune came from the sea at night.' },
      { act: 'shake', pic: 'tune', say: 'I’ve tried a hundred endings for my song. None fit!', memo: 'Marlo can’t finish his biggest song.' },
      { act: 'dance', pic: 'clink', say: 'Clinking cups! That’s the ending my song needed!', memo: 'The sounds of your cafe finished Marlo’s song.' },
    ],
  },
  {
    id: 'quill',
    name: 'Quill',
    role: 'Lantern keeper',
    fav: 'pancake',
    lv: 9,
    hi: ['...good evening. A quiet table, please.', '...is this seat free?', '...it smells warm in here.'],
    ch: [
      { act: 'bow', pic: 'lanterns', say: '...I saw the lights of your cafe from the water.', memo: 'Quill is shy, but your lights made him feel welcome.' },
      { act: 'look', pic: 'boat', say: '...I hold a lantern so small boats get home.', memo: 'Quill guides boats home and never tells anyone.' },
      { act: 'bow', pic: 'honey', say: '...Bram came to thank me. We had honey cake.', memo: 'Bram and Quill are friends now.' },
      { act: 'wave', pic: 'rest', say: '...I took a night off. Every boat still got home.', memo: 'Quill’s first night off in years, spent with you.' },
    ],
  },
  {
    id: 'hush',
    name: 'Hush',
    role: 'Snow moth',
    fav: 'cocoa',
    lv: 11,
    hi: ['hello. it’s so cosy in here', 'i brought you a snowflake. it melted', 'may i sit in the quietest corner?'],
    ch: [
      { act: 'wave', pic: 'flake', say: 'i put every snowflake down by hand', memo: 'One flake at a time.' },
      { act: 'look', pic: 'paws', say: 'those paw prints in the snow? i make them', memo: 'Hush leaves cat prints in fresh snow for fun.' },
      { act: 'bow', pic: 'nose', say: 'i put one flake on the island’s nose. it smiled', memo: 'Hush says the island is warm, like a sleeping animal.' },
      { act: 'cheer', pic: 'eye', say: 'the island is asleep. i think you could wake it', memo: 'Hush has always known the island is alive.' },
    ],
  },
  /* the far cove: they move in one after the other */
  {
    id: 'poppy',
    name: 'Poppy',
    role: 'Gardener',
    fav: 'pie',
    lv: 5,
    hi: ['Sorry about my muddy boots!', 'I’ve been planting since sunrise. I’m famished!', 'I hugged a tree and got stuck again.'],
    ch: [
      { act: 'wave', pic: 'daisy', say: 'I planted a hundred seeds. I forgot what they are!', memo: 'Poppy never labels her seeds. It’s always a surprise.' },
      { act: 'shake', pic: 'umbrella', say: 'Nobody ever hugs a hedgehog, you know.', memo: 'So you gave Poppy a careful hug.' },
      { act: 'look', pic: 'potdaisy', say: 'This flower only grows when Marlo plays.', memo: 'Poppy grew a rare flower that loves music.' },
      { act: 'cheer', pic: 'rainbow', say: 'The whole field is in bloom! Come and look!', memo: 'All of Poppy’s seeds bloomed on the same morning.' },
    ],
  },
  {
    id: 'rusty',
    name: 'Rusty',
    role: 'Treasure hunter',
    fav: 'toast',
    lv: 7,
    hi: ['Anything hot, please. I’ve been digging since six.', 'Is that a coin under the table? No. A crumb.', 'I found a teaspoon today. You can have it.'],
    ch: [
      { act: 'look', pic: 'boot', say: 'Nine boots this week, and not one pair.', memo: 'Rusty keeps every boot he digs up, just in case.' },
      { act: 'shake', pic: 'map', say: 'You’ve got good eyes. You should try this.', memo: 'Rusty lent you his first detector. Then he said keep it.' },
      { act: 'look', pic: 'bell', say: 'I’m looking for my grandad’s bicycle bell.', memo: 'Rusty’s grandad lost his bell here on his honeymoon.' },
      { act: 'cheer', pic: 'rainbow', say: 'I found the bell! It still rings! Listen!', memo: 'Ding! Rusty’s grandad heard it over the telephone.' },
    ],
  },
  {
    id: 'iris',
    name: 'Iris',
    role: 'Photographer',
    fav: 'chowder',
    lv: 10,
    hi: ['Oh! You can see me? I was being a chair.', 'Pretend I’m not here. People smile better.', 'Your soup is so pretty. Don’t eat it yet!'],
    ch: [
      { act: 'look', pic: 'wall', say: 'Don’t mind me. I was being a wall.', memo: 'Iris can blend in with anything, except a queue.' },
      { act: 'frame', pic: 'camera', say: 'You notice things. You ought to have a camera.', memo: 'Iris gave you a camera with a dent in it.' },
      { act: 'shake', pic: 'curtain', say: 'Can you find me in our family photo? Nobody can.', memo: 'Iris is in every family photo. She’s the curtains.' },
      { act: 'cheer', pic: 'smile', say: 'Look! I forgot to hide, and it’s my best one!', memo: 'The first photo with Iris in it. She’s bright pink!' },
    ],
  },
  {
    id: 'tumble',
    name: 'Old Tumble',
    role: 'Retired courier',
    fav: 'tea',
    lv: 8,
    hi: ['I set off for lunch on Tuesday. Here I am!', 'No rush with the food. I’m never in a rush.', 'I’ll have something warm, please.'],
    ch: [
      { act: 'look', pic: 'clock', say: 'I once won a medal. It was for trying hard.', memo: 'Tumble was the slowest courier, and the most careful.' },
      { act: 'shake', pic: 'map', say: 'I have one parcel left. I never found the address.', memo: 'Tumble has kept one undelivered parcel for forty years.' },
      { act: 'bow', pic: 'letter', say: 'The label says: “To whoever is asleep.”', memo: 'It’s the same address as on Pell’s lost letter.' },
      { act: 'cheer', pic: 'rest', say: 'I delivered it to the island. Forty years late!', memo: 'Tumble finally delivered his last parcel.' },
    ],
  },
  {
    id: 'basil',
    name: 'Basil',
    role: 'Painter',
    fav: 'pancake',
    lv: 17,
    hi: ['Your cakes are too pretty to eat! I’ll manage.', 'Is this sauce or paint on my sleeve?', 'I’m starving. I forgot lunch while painting.'],
    ch: [
      { act: 'look', pic: 'colours', say: 'I’ve painted that wave sixty times. It keeps moving!', memo: 'Basil has sixty paintings of the same wave.' },
      { act: 'shake', pic: 'notebook', say: 'I only paint people from behind. Faces scare me.', memo: 'Basil was too shy to ask anyone to look at him.' },
      { act: 'wave', pic: 'photo', say: 'Hold still. I’d like to paint your face!', memo: 'Basil painted his first face, and it’s yours.' },
      { act: 'dance', pic: 'rainbow', say: 'The island smiled at me, and I painted it!', memo: 'Basil’s painting of the smiling island.' },
    ],
  },
  {
    id: 'olive',
    name: 'Olive',
    role: 'Astronomer',
    fav: 'cocoa',
    lv: 14,
    hi: ['Is it morning already? Or is it still yesterday?', 'Something warm, please. I was up all night.', 'I’m awake! What were we talking about?'],
    ch: [
      { act: 'look', pic: 'lanterns', say: 'Every star could be a little cafe far away.', memo: 'Olive waves at the stars, just in case.' },
      { act: 'shake', pic: 'notebook', say: 'One star is missing from my old star book.', memo: 'Olive’s old book shows a star that’s gone now.' },
      { act: 'look', pic: 'moontune', say: 'The island hums at night. It’s Marlo’s tune!', memo: 'Olive and Marlo both know the island’s tune.' },
      { act: 'cheer', pic: 'eye', say: 'I found the missing star! It’s in the island’s eye!', memo: 'Olive found her missing star shining in the bay.' },
    ],
  },
];

const FINDS = [
  { id: 'f0', s: 2, name: 'Rosy shell', note: 'Still humming.' },
  { id: 'f1', s: 2, name: 'Corked bottle', note: 'It says “hello?”' },
  { id: 'f2', s: 2, name: 'Speckled pebble', note: 'Nearly an egg.' },
  { id: 'f3', s: 3, name: 'Sleepy starfish', note: 'Borrowed, not kept.' },
  { id: 'f4', s: 3, name: 'Sea glass', note: 'Somebody’s window, once.' },
  { id: 'f5', s: 3, name: 'Toy boat', note: 'Captain unknown.' },
  { id: 'f6', s: 0, name: 'Drifting acorn', note: 'A long way from home.' },
  { id: 'f7', s: 0, name: 'Brass button', note: 'From a very large coat.' },
  { id: 'f8', s: 0, name: 'Amber leaf', note: 'The sun got stuck.' },
  { id: 'f9', s: 1, name: 'Ice bell', note: 'Rings once a day.' },
  { id: 'f10', s: 1, name: 'Lost mitten', note: 'The other’s fine too.' },
  { id: 'f11', s: 1, name: 'Fallen star', note: 'Warm in the pocket.' },
];

// The one headline number. Everything you do feeds it, and it alone decides what is unlocked (every `lv` in this file).
const LEVEL_MAX = 40,
  XP_WAS = (l) => Math.round(12 + 13 * l + 1.1 * l * l + 0.035 * l ** 3), // before the cove slowed down; game.js turns old saves over
  // The pace of the whole game in one number: the first evening runs as written in this file, from level 10 on everything takes nearly twice as long.
  SLOW = (l) => 1 + 0.9 * Math.min(1, Math.max(0, (l - 1) / 9)),
  LEVEL_XP = (l) => Math.round(XP_WAS(l) * SLOW(l)); // from level l to l + 1
const XP = { serve: 2, perfect: 1, heart: 2, gather: 1 }; // each time; the ones below are a share of the current level
const XP_PART = { task: 0.015, buy: 0.05, star: 0.06, stage: 0.1, story: 0.06 };
// Mastery: how often a dish must be served for each star. A star adds 20% to its price and brings a parcel.
const STAR_AT = [10, 40, 120, 300, 800],
  STAR_PRICE = 0.2;

// What you gather and catch: ingredients for the cafe, never a price
const MATERIALS = ['fruit', 'ground', 'shell', 'wood', 'fish'];
// Tools, bought with coins one step at a time. A tool brings home as many things per pick as its level. `for` lists what it gathers.
// shop: sold on that page instead of in the workshop
// from: the level everybody starts with (0 = has to be bought first). needs: a tool that comes before it. names: every step has its own name.
const TOOLS = {
  tray: { name: 'Tray', for: [], from: 1, names: ['Two-plate tray', 'Three-plate tray'] },
  basket: { name: 'Basket', for: ['fruit', 'ground', 'shell'], from: 1 },
  axe: { name: 'Axe', for: ['wood'], from: 1 },
  rod: { name: 'Fishing rod', for: ['fish'], from: 0, shop: 'bait', names: ['Hazel rod', 'Bamboo rod', 'Harbour rod', 'Deep-sea rod', 'Moonsilver rod'] },
  bait: { name: 'Bait', for: [], from: 0, needs: 'rod', shop: 'bait', names: ['Wriggly worms', 'Shiny shrimps', 'Firefly bait', 'Moonlight bait'] },
};
// The next steps: lv = cove level.
const TOOL_STEPS = {
  // plates you can carry at once
  tray: [
    { lv: 3, cost: { coins: 180 } },
    { lv: 14, cost: { coins: 9000 } },
  ],
  basket: [
    { lv: 3, cost: { coins: 220 } },
    { lv: 9, cost: { coins: 2600 } },
    { lv: 18, cost: { coins: 24000 } },
    { lv: 27, cost: { coins: 105000 } },
  ],
  axe: [
    { lv: 4, cost: { coins: 330 } },
    { lv: 10, cost: { coins: 3400 } },
    { lv: 19, cost: { coins: 28000 } },
    { lv: 28, cost: { coins: 115000 } },
  ],
  // sold by Finlo. The first takes about a week of saving; every one after it brings up creatures the last could not (`rod` in FISH)
  rod: [
    { lv: 5, cost: { coins: 4500 } },
    { lv: 13, cost: { coins: 11000 } },
    { lv: 20, cost: { coins: 36000 } },
    { lv: 27, cost: { coins: 90000 } },
    { lv: 34, cost: { coins: 210000 } },
  ],
  // better bait: bites come sooner, and shy creatures (`bait` in FISH) come at all
  bait: [
    { lv: 7, cost: { coins: 900 } },
    { lv: 14, cost: { coins: 7000 } },
    { lv: 21, cost: { coins: 32000 } },
    { lv: 30, cost: { coins: 120000 } },
  ],
};

// Pets: one walks with you and helps (perk: as in PROJECTS below), the others laze about at the cafe. Models are in pets.js.
const PETS = [
  { id: 'duck', name: 'Pudding', kind: 'Duckling', lv: 3, cost: { coins: 260 }, perk: 'guests', each: 0.05 },
  { id: 'pup', name: 'Biscuit', kind: 'Puppy', lv: 7, cost: { coins: 1500 }, perk: 'ground', each: 1 },
  { id: 'kitten', name: 'Miso', kind: 'Kitten', lv: 12, cost: { coins: 6800 }, perk: 'fish', each: 1 },
  { id: 'panda', name: 'Maple', kind: 'Red panda', lv: 17, cost: { coins: 19500 }, perk: 'fruit', each: 1 },
  { id: 'penguin', name: 'Button', kind: 'Penguin', lv: 23, cost: { coins: 52000 }, perk: 'easy', each: 0.25 },
  { id: 'turtle', name: 'Mossy', kind: 'Garden turtle', lv: 29, cost: { coins: 118000 }, perk: 'coins', each: 0.08 },
  { id: 'jelly', name: 'Lumi', kind: 'Moon jelly', lv: 37, cost: { coins: 215000 }, perk: 'lucky', each: 0.03 },
];

// Doing up the town, the long goals: three stages each. Every finished stage adds `each` of its `bonus`, for good.
// bonus: coins and xp (share), fruit/ground/shell/wood/fish (extra per pick), guests (share sooner), easy (seconds of golden ring), lucky (chance of a golden guest)
const stages = (coins) => [1, 1.7, 2.8].map((k) => ({ coins: Math.round((coins * k) / 50) * 50 }));
const PROJECTS = [
  { id: 'lamps', name: 'Street lamps', note: 'Everything earns more', bonus: 'coins', each: 0.03, lv: 4, stages: stages(330) },
  { id: 'garden', name: 'Town garden', note: 'More in every patch', bonus: 'ground', each: 1 / 3, lv: 6, stages: stages(730) },
  { id: 'bridge', name: 'Old bridge', note: 'Visitors come sooner', bonus: 'guests', each: 0.03, lv: 8, stages: stages(1600) },
  { id: 'orchard', name: 'Orchard', note: 'More on every tree', bonus: 'fruit', each: 1 / 3, lv: 12, stages: stages(4800) },
  { id: 'stage', name: 'Garden stage', note: 'Rory sings here every Saturday', bonus: 'guests', each: 0.02, lv: 13, need: 'rory', stages: stages(5600) },
  { id: 'bandstand', name: 'Bandstand', note: 'The cove grows faster', bonus: 'xp', each: 0.03, lv: 16, stages: stages(12000) },
  { id: 'harbour', name: 'Harbour', note: 'More on every line', bonus: 'fish', each: 1 / 3, lv: 21, stages: stages(27000) },
  { id: 'baths', name: 'Bathhouse', note: 'The golden ring lasts longer', bonus: 'easy', each: 0.12, lv: 26, stages: stages(57000) },
  { id: 'lens', name: 'Lighthouse lens', note: 'More golden guests', bonus: 'lucky', each: 0.015, lv: 34, stages: stages(94000) },
];

// Small jobs, one at a time and always one on screen. n grows a little as the cafe does.
const TASKS = [
  { id: 'serve', t: 'Serve orders', n: 6, grow: 0.7 },
  { id: 'gather', t: 'Gather things', n: 6, grow: 1.4 },
  { id: 'perfect', t: 'Serve just right', n: 4, grow: 0.55 },
  { id: 'special', t: 'Serve the special', n: 3, grow: 0.25 },
  { id: 'flow', t: 'Serve just right in a row', n: 3, grow: 0.1, max: 1 },
];

// Festival nights: three captions at most, each with how far Oom has risen
// FEST_OPEN: how the night begins, by season. FEST: Oom's story, by how many festivals you have seen.
const FEST_OPEN = ['Candles, for the harvest moon.', 'A light for every boat home.', 'Bram rings the old ferry bell.', 'Lantern Night. Nobody goes home.'];
const FEST = [
  [
    ['The islet sighs.', 0.34],
    ['Islands don’t do that.', 0.34],
  ],
  [
    ['One eye opens. Big as your door.', 0.76],
    ['It smiles. Back to sleep.', 0.74],
  ],
  [
    ['The bay hums back.', 0.4],
    ['Two eyes, round as moons!', 0.82],
  ],
  [
    ['The bay rises. And rises.', 1],
    ['“Is it too late for tea?”', 1.25],
  ],
];
const FEST_AGAIN = ['Oom leans in. Everyone waves.', 'One enormous tea, please!'];

// Reasons to come back. Nothing is ever lost by staying away, and nothing costs real money.
const GIFTS = [
  { t: 'A purse of coins', k: 'coins', n: 1 },
  { t: 'Two parcels', k: 'box', n: 2 },
  { t: 'A bigger purse', k: 'coins', n: 2 },
  { t: 'A keepsake', k: 'find', n: 1 },
  { t: 'Three parcels', k: 'box', n: 3 },
  { t: 'A heavy purse', k: 'coins', n: 4 },
  { t: 'A golden parcel', k: 'gold', n: 1 },
];
// Parcels: chance out of 100. A golden result is guaranteed at least every 10th parcel.
const PARCEL = [
  { k: 'small', p: 40, name: 'A handful of coins' },
  { k: 'stuff', p: 30, name: 'A basket of ingredients' },
  { k: 'mid', p: 19, name: 'A purse of coins' },
  { k: 'find', p: 8, name: 'A keepsake' },
  { k: 'gold', p: 3, name: 'Treasure!' },
];

// Prices follow the pace (SLOW), rounded to look like prices.
{
  const round = (n) => {
      const q = 10 ** Math.max(1, Math.floor(Math.log10(n)) - 1);
      return n < 100 ? Math.round(n / 5) * 5 : Math.round(n / q) * q;
    },
    dear = (x, lv = x.lv || 1) => {
      if (x.lesson) x.lesson = round(x.lesson * SLOW(lv));
      if (typeof x.cost === 'number') x.cost = x.cost && round(x.cost * SLOW(lv));
      else if (x.cost?.coins) x.cost = { ...x.cost, coins: lv < 3 ? x.cost.coins : round(x.cost.coins * SLOW(lv)) };
    };
  for (const L of [DISHES, UPGRADES, STAFF, CLOTHES, TABLES, CHAIRS, SEATS, CLOTHS, WALLS, FLOORS, DECOR, PETS, ...Object.values(TOOL_STEPS)]) for (const x of L) dear(x);
  for (const p of PROJECTS) p.stages = p.stages.map((c, i) => ({ ...c, coins: round(c.coins * SLOW(p.lv + i * 2)) }));
}
