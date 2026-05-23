// Hinglish flavor strings used throughout the UI. Keep them short, punchy, meme-able.

export const LOADING_MESSAGES = [
  'Chai bana rahe hain... ☕',
  'Imposter ko dhundh rahe hain... 🕵️',
  'Suspense build kar rahe hain... 🎬',
  'Words shuffle ho rahe hain... 🎲',
  'Bhai thoda ruk... ⏳',
  'Lights, camera, drama... 🎥',
  'Setting up the chaos... 💥',
  'Players ko line mein laga rahe hain... 🚦',
];

export const IMPOSTER_CAUGHT_LINES = [
  'Bhai pakda gaya 😂',
  'Suspicious banda detected 🚨',
  'Game over for the snake 🐍',
  'Sherlock Holmes ho kya? 🔍',
  'Imposter ka dabba gul 💡',
];

export const IMPOSTER_WON_LINES = [
  'Too smooth to detect 😎',
  'Imposter said "main hi tha" 🥷',
  'Bewakoof bana diya sabko 🤡',
  'Oscar deserved 🏆',
  'Mr. White ka asli avatar 🎭',
];

export const CIVILIAN_WIN_LINES = [
  'Justice served 🍛',
  'Team work makes the dream work 💪',
  'Imposter ki band baj gayi 🎺',
  'Sherlock squad assemble 🕵️‍♀️',
  'Public ka faisla final 🗳️',
];

export const RANDOM_NICK_PREFIXES = [
  'Pakka',
  'Filmy',
  'Bindaas',
  'Jugaadu',
  'Dhakkad',
  'Chillax',
  'Mast',
  'Lit',
  'Sasta',
  'Premium',
];

export const RANDOM_NICK_SUFFIXES = [
  'Bhai',
  'Boss',
  'Babu',
  'Ji',
  'Don',
  'Singh',
  'Yaar',
  'Star',
  'Kumar',
  'Pandey',
];

export function randomNickname() {
  const a = RANDOM_NICK_PREFIXES[Math.floor(Math.random() * RANDOM_NICK_PREFIXES.length)];
  const b = RANDOM_NICK_SUFFIXES[Math.floor(Math.random() * RANDOM_NICK_SUFFIXES.length)];
  const n = Math.floor(10 + Math.random() * 89);
  return `${a}${b}${n}`;
}

export function randomLine(list) {
  return list[Math.floor(Math.random() * list.length)];
}
