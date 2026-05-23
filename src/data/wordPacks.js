import packs from './wordPacks.json';

export const WORD_PACKS = packs;
export const PACK_LIST = Object.values(packs);

export function getRandomPair(packId) {
  const pack = packs[packId] || packs.bollywood;
  const pair = pack.pairs[Math.floor(Math.random() * pack.pairs.length)];
  // A "pair" can occasionally be a triplet — pick two distinct items.
  if (pair.length >= 2) {
    const shuffled = [...pair].sort(() => Math.random() - 0.5);
    return { civilian: shuffled[0], imposter: shuffled[1], pack: pack.name };
  }
  return { civilian: pair[0], imposter: pair[0], pack: pack.name };
}
