export const EMOJI_MAP: Record<string, string> = {
  // Clothing
  socks: '🧦',
  sock: '🧦',
  shirt: '👕',
  shirts: '👕',
  tshirt: '👕',
  tee: '👕',
  shorts: '🩳',
  pants: '👖',
  trousers: '👖',
  jeans: '👖',
  underwear: '🩲',
  underpants: '🩲',
  boxers: '🩲',
  briefs: '🩲',
  bra: '🩱',
  swimsuit: '🩱',
  bikini: '👙',
  dress: '👗',
  skirt: '👗',
  jacket: '🧥',
  coat: '🧥',
  hoodie: '🧥',
  sweater: '🧥',
  jumper: '🧥',
  belt: '👔',
  tie: '👔',
  hat: '🧢',
  cap: '🧢',
  beanie: '🧢',
  scarf: '🧣',
  gloves: '🧤',

  // Footwear
  shoes: '👟',
  sneakers: '👟',
  trainers: '👟',
  boots: '👢',
  sandals: '🩴',
  'flip flops': '🩴',
  flipflops: '🩴',
  slippers: '🩴',
  heels: '👠',

  // Toiletries
  toothbrush: '🪥',
  toothpaste: '🪥',
  razor: '🪒',
  shaving: '🪒',
  lotion: '🧴',
  sunscreen: '🧴',
  deodorant: '🧴',
  moisturiser: '🧴',
  moisturizer: '🧴',
  shampoo: '🧴',
  conditioner: '🧴',
  soap: '🧼',
  bodywash: '🧼',
  towel: '🛁',
  hairdryer: '💇',
  hairbrush: '💇',
  comb: '💇',
  perfume: '🌸',
  cologne: '🌸',
  makeup: '💄',
  lipstick: '💄',
  mascara: '💄',
  eyeliner: '💄',
  contacts: '👁️',
  contactlenses: '👁️',
  glasses: '👓',
  sunglasses: '🕶️',
  shades: '🕶️',
  mask: '😷',
  earplugs: '👂',

  // Tech
  phone: '📱',
  mobile: '📱',
  charger: '🔌',
  laptop: '💻',
  computer: '💻',
  tablet: '📱',
  ipad: '📱',
  headphones: '🎧',
  earphones: '🎧',
  earbuds: '🎧',
  camera: '📷',
  powerbank: '🔋',
  adapter: '🔌',
  cable: '🔌',
  watch: '⌚',

  // Documents & travel
  passport: '🛂',
  visa: '🛂',
  wallet: '👛',
  purse: '👛',
  keys: '🔑',
  key: '🔑',
  tickets: '🎫',
  ticket: '🎫',
  insurance: '📋',
  itinerary: '📋',

  // Health
  medicine: '💊',
  medication: '💊',
  vitamins: '💊',
  supplements: '💊',
  bandages: '🩹',
  bandaid: '🩹',
  firstaid: '🩺',

  // Bags & accessories
  backpack: '🎒',
  bag: '👜',
  luggage: '🧳',
  suitcase: '🧳',
  lock: '🔒',
  padlock: '🔒',

  // Comfort / sleep
  pillow: '🛏️',
  blanket: '🛏️',
  sleepingbag: '🛏️',

  // Food & drink
  snacks: '🍿',
  snack: '🍿',
  water: '💧',
  bottle: '🍶',
  waterbottle: '💧',

  // Misc home / to-do
  umbrella: '☂️',
  book: '📖',
  books: '📖',
  journal: '📔',
  notebook: '📔',
  mail: '📬',
  trash: '🗑️',
  clean: '🧹',
  vacuum: '🧹',
  plants: '🪴',
  plant: '🪴',
};

export function getEmojiForText(text: string): string {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);

  // Collect all keys, sorted longest first to prioritize specific matches
  const keys = Object.keys(EMOJI_MAP).sort((a, b) => b.length - a.length);

  // Check full input string against each key (longest first)
  for (const key of keys) {
    if (lower.includes(key)) {
      return EMOJI_MAP[key];
    }
  }

  // Check individual words
  for (const word of words) {
    for (const key of keys) {
      if (word === key || word.startsWith(key) || key.startsWith(word)) {
        return EMOJI_MAP[key];
      }
    }
  }

  return '📦';
}
