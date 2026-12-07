/**
 * Everyday words a beginner or a child learns first, with an emoji to show while the tutor says
 * them. Matched instantly against the tutor's live caption — no extra requests.
 */
export const PICTURE_WORDS: Record<string, string> = {
  dog: '🐶', puppy: '🐶', cat: '🐱', kitten: '🐱', cow: '🐮', horse: '🐴', pig: '🐷', sheep: '🐑',
  chicken: '🐔', duck: '🦆', bird: '🐦', fish: '🐟', rabbit: '🐰', bunny: '🐰', mouse: '🐭',
  lion: '🦁', tiger: '🐯', bear: '🐻', monkey: '🐵', elephant: '🐘', giraffe: '🦒', frog: '🐸',
  snake: '🐍', butterfly: '🦋', bee: '🐝', turtle: '🐢', dinosaur: '🦖', owl: '🦉', penguin: '🐧',
  apple: '🍎', banana: '🍌', orange: '🍊', grapes: '🍇', strawberry: '🍓', watermelon: '🍉',
  bread: '🍞', cheese: '🧀', egg: '🥚', milk: '🥛', water: '💧', juice: '🧃', cake: '🎂',
  pizza: '🍕', ice: '🧊', 'ice cream': '🍦', cookie: '🍪', carrot: '🥕', tomato: '🍅', coffee: '☕',
  tea: '🍵', sandwich: '🥪', soup: '🍲', chocolate: '🍫', candy: '🍬',
  red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡', purple: '🟣', black: '⚫', white: '⚪',
  brown: '🟤', pink: '🩷',
  one: '1️⃣', two: '2️⃣', three: '3️⃣', four: '4️⃣', five: '5️⃣', six: '6️⃣', seven: '7️⃣',
  eight: '8️⃣', nine: '9️⃣', ten: '🔟',
  sun: '☀️', moon: '🌙', star: '⭐', rain: '🌧️', snow: '❄️', cloud: '☁️', tree: '🌳', flower: '🌸',
  sea: '🌊', beach: '🏖️', mountain: '⛰️', fire: '🔥', rainbow: '🌈',
  house: '🏠', home: '🏠', car: '🚗', bus: '🚌', train: '🚆', plane: '✈️', airplane: '✈️',
  bike: '🚲', boat: '⛵', ball: '⚽', book: '📖', phone: '📱', bed: '🛏️', chair: '🪑', door: '🚪',
  shoe: '👟', shoes: '👟', hat: '🧢', shirt: '👕', glasses: '👓', key: '🔑', clock: '⏰',
  hand: '✋', eye: '👁️', eyes: '👀', nose: '👃', ear: '👂', mouth: '👄', foot: '🦶', head: '🙂',
  mom: '👩', mother: '👩', dad: '👨', father: '👨', baby: '👶', boy: '👦', girl: '👧',
  family: '👨‍👩‍👧', friend: '🧑‍🤝‍🧑', teacher: '🧑‍🏫', doctor: '🧑‍⚕️',
  happy: '😊', sad: '😢', angry: '😠', tired: '😴', hungry: '😋', love: '❤️', hello: '👋', hi: '👋',
  bye: '👋', goodbye: '👋', yes: '👍', no: '👎', please: '🙏', 'thank you': '🙏', sorry: '😔',
  music: '🎵', song: '🎶', game: '🎲', school: '🏫', birthday: '🎂', gift: '🎁', money: '💰',
  morning: '🌅', night: '🌙', hot: '🥵', cold: '🥶', big: '🐘', small: '🐭',
};

const escape = (w: string): string => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ENTRIES = Object.entries(PICTURE_WORDS).sort((a, b) => b[0].length - a[0].length);
const PATTERNS = ENTRIES.map(([word, emoji]) => ({ word, emoji, re: new RegExp(`\\b${escape(word)}\\b`, 'i') }));

/** The last picture word in a piece of tutor speech (the one most likely being taught right now). */
export const lastPictureWord = (text: string): { word: string; emoji: string } | null => {
  let best: { word: string; emoji: string; at: number } | null = null;
  for (const p of PATTERNS) {
    const m = p.re.exec(text);
    if (!m) continue;
    // Find the last occurrence of this word.
    const at = text.toLowerCase().lastIndexOf(m[0].toLowerCase());
    if (!best || at > best.at) best = { word: p.word, emoji: p.emoji, at };
  }
  return best ? { word: best.word, emoji: best.emoji } : null;
};
