import { shuffle, pickRandom } from './helpers';

// ============================================================================
// Roles & special roles
// ============================================================================
// Base role — every player has exactly one.
export const ROLE = {
  CIVILIAN: 'civilian',
  UNDERCOVER: 'undercover',
  MRWHITE: 'mrwhite',
};

// Special roles are an *overlay* — a player can carry one or more special tags
// on top of their base role. (Some specials make less sense overlapping; we
// avoid the worst conflicts at assignment time.)
export const SPECIAL = {
  GODDESS: 'goddessOfJustice',
  LOVERS: 'lovers',
  MRMEME: 'mrMeme',
  REVENGER: 'revenger',
  DUELISTS: 'duelists',
  GHOST: 'ghost',
  VENDOR: 'falafelVendor',
  BOOMERANG: 'boomerang',
  JOYFOOL: 'joyFool',
};

export const SPECIAL_META = {
  [SPECIAL.GODDESS]: {
    label: 'Goddess of Justice',
    emoji: '⚖️',
    minPlayers: 4,
    desc: 'Breaks vote ties — picks who gets eliminated.',
  },
  [SPECIAL.LOVERS]: {
    label: 'The Lovers',
    emoji: '💞',
    minPlayers: 5,
    desc: 'Two linked players. If one goes out, the other goes too.',
  },
  [SPECIAL.MRMEME]: {
    label: 'Mr. Meme',
    emoji: '🤡',
    minPlayers: 4,
    desc: 'Each round, one random player must describe by gestures only (in-person play).',
  },
  [SPECIAL.REVENGER]: {
    label: 'The Revenger',
    emoji: '🗡️',
    minPlayers: 5,
    desc: 'When eliminated, takes one player down with them.',
  },
  [SPECIAL.DUELISTS]: {
    label: 'The Duelists',
    emoji: '⚔️',
    minPlayers: 5,
    desc: 'Two rivals — whoever survives the other earns +2, loser −2.',
  },
  [SPECIAL.GHOST]: {
    label: 'The Ghost',
    emoji: '👻',
    minPlayers: 4,
    desc: 'Keeps voting and reacting after being eliminated.',
  },
  [SPECIAL.VENDOR]: {
    label: 'The Falafel Vendor',
    emoji: '🌯',
    minPlayers: 4,
    desc: 'Each round, secretly gives one player a Shield (immune once) and another a Curse (vote doesn\'t count).',
  },
  [SPECIAL.BOOMERANG]: {
    label: 'The Boomerang',
    emoji: '🪃',
    minPlayers: 4,
    desc: 'First time they\'re the top vote, votes reflect back onto voters. One-time use.',
  },
  [SPECIAL.JOYFOOL]: {
    label: 'The Joy Fool',
    emoji: '🃏',
    minPlayers: 4,
    desc: 'If eliminated first in the game, scores +4 bonus points.',
  },
};

// ----------------------------------------------------------------------------
// Suggested role counts for a given player count. Closely follows the original
// Yanstar Undercover game's defaults.
// ----------------------------------------------------------------------------
export function suggestRoleCounts(playerCount) {
  if (playerCount <= 3) return { undercover: 1, mrwhite: 0 };
  if (playerCount <= 4) return { undercover: 1, mrwhite: 0 };
  if (playerCount <= 5) return { undercover: 1, mrwhite: 1 };
  if (playerCount <= 6) return { undercover: 1, mrwhite: 1 };
  if (playerCount <= 7) return { undercover: 2, mrwhite: 1 };
  if (playerCount <= 9) return { undercover: 2, mrwhite: 1 };
  if (playerCount <= 11) return { undercover: 3, mrwhite: 1 };
  if (playerCount <= 13) return { undercover: 3, mrwhite: 2 };
  if (playerCount <= 16) return { undercover: 4, mrwhite: 2 };
  return { undercover: 5, mrwhite: 2 };
}

// ----------------------------------------------------------------------------
// Assign base + special roles given a settings blob.
// Returns:
//   {
//     assignments: { [uid]: { role, specials: string[] } },
//     loverPair: [uid, uid] | null,
//     duelistPair: [uid, uid] | null,
//     goddessId: uid | null,
//     vendorId: uid | null,
//     boomerangId: uid | null,
//     joyFoolId: uid | null,
//     revengerId: uid | null,
//   }
// ----------------------------------------------------------------------------
export function assignRoles(playerIds, settings) {
  const ids = shuffle(playerIds);
  const count = ids.length;
  const { undercover: ucCount, mrwhite: mwCount } = clampCounts(
    settings.undercoverCount ?? suggestRoleCounts(count).undercover,
    settings.mrWhiteCount ?? suggestRoleCounts(count).mrwhite,
    count,
  );

  const assignments = {};
  ids.forEach((id) => {
    assignments[id] = { role: ROLE.CIVILIAN, specials: [] };
  });

  // Distribute undercover first, then Mr. White from what's left.
  const pool = [...ids];
  for (let i = 0; i < ucCount; i += 1) {
    const pick = pool.shift();
    assignments[pick].role = ROLE.UNDERCOVER;
  }
  for (let i = 0; i < mwCount; i += 1) {
    const pick = pool.shift();
    assignments[pick].role = ROLE.MRWHITE;
  }

  const enabled = settings.specialRoles || {};
  const result = {
    loverPair: null,
    duelistPair: null,
    goddessId: null,
    vendorId: null,
    boomerangId: null,
    joyFoolId: null,
    revengerId: null,
  };

  // Helper to pick a random uid that doesn't already carry a "structural" special
  // (Goddess / Vendor / Boomerang / JoyFool / Revenger / Lover / Duelist).
  // Mr. Meme is per-round and assigned separately.
  const used = new Set();
  const freePick = () => {
    const candidates = ids.filter((id) => !used.has(id));
    if (!candidates.length) return null;
    const choice = pickRandom(candidates);
    used.add(choice);
    return choice;
  };

  if (enabled[SPECIAL.GODDESS] && count >= SPECIAL_META[SPECIAL.GODDESS].minPlayers) {
    const id = freePick();
    if (id) {
      assignments[id].specials.push(SPECIAL.GODDESS);
      result.goddessId = id;
    }
  }
  if (enabled[SPECIAL.VENDOR] && count >= SPECIAL_META[SPECIAL.VENDOR].minPlayers) {
    const id = freePick();
    if (id) {
      assignments[id].specials.push(SPECIAL.VENDOR);
      result.vendorId = id;
    }
  }
  if (enabled[SPECIAL.BOOMERANG] && count >= SPECIAL_META[SPECIAL.BOOMERANG].minPlayers) {
    const id = freePick();
    if (id) {
      assignments[id].specials.push(SPECIAL.BOOMERANG);
      result.boomerangId = id;
    }
  }
  if (enabled[SPECIAL.JOYFOOL] && count >= SPECIAL_META[SPECIAL.JOYFOOL].minPlayers) {
    const id = freePick();
    if (id) {
      assignments[id].specials.push(SPECIAL.JOYFOOL);
      result.joyFoolId = id;
    }
  }
  if (enabled[SPECIAL.REVENGER] && count >= SPECIAL_META[SPECIAL.REVENGER].minPlayers) {
    const id = freePick();
    if (id) {
      assignments[id].specials.push(SPECIAL.REVENGER);
      result.revengerId = id;
    }
  }
  if (enabled[SPECIAL.GHOST] && count >= SPECIAL_META[SPECIAL.GHOST].minPlayers) {
    // The Ghost is a passive tag — give it to any free player.
    const id = freePick();
    if (id) assignments[id].specials.push(SPECIAL.GHOST);
  }
  if (enabled[SPECIAL.LOVERS] && count >= SPECIAL_META[SPECIAL.LOVERS].minPlayers) {
    const a = freePick();
    const b = freePick();
    if (a && b) {
      assignments[a].specials.push(SPECIAL.LOVERS);
      assignments[b].specials.push(SPECIAL.LOVERS);
      result.loverPair = [a, b];
    }
  }
  if (enabled[SPECIAL.DUELISTS] && count >= SPECIAL_META[SPECIAL.DUELISTS].minPlayers) {
    const a = freePick();
    const b = freePick();
    if (a && b) {
      assignments[a].specials.push(SPECIAL.DUELISTS);
      assignments[b].specials.push(SPECIAL.DUELISTS);
      result.duelistPair = [a, b];
    }
  }

  return { assignments, ...result };
}

function clampCounts(uc, mw, total) {
  // Keep at least 1 civilian and don't over-fill.
  let undercover = Math.max(0, Math.floor(uc));
  let mrwhite = Math.max(0, Math.floor(mw));
  while (undercover + mrwhite >= total) {
    if (mrwhite > 0) mrwhite -= 1;
    else if (undercover > 0) undercover -= 1;
    else break;
  }
  return { undercover, mrwhite };
}

// Pick a random non-eliminated player for the Mr. Meme spotlight each clue round.
export function pickMrMeme(playersMap) {
  const alive = Object.entries(playersMap || {})
    .filter(([, p]) => !p.eliminated)
    .map(([id]) => id);
  if (!alive.length) return null;
  return pickRandom(alive);
}

// Player view: what does *this* player see as their secret?
export function wordForPlayer({ role, words }) {
  if (!words) return null;
  if (role === ROLE.MRWHITE) return null; // no word — must bluff
  if (role === ROLE.UNDERCOVER) return words.undercover;
  return words.civilian;
}

// ----------------------------------------------------------------------------
// Win-condition resolver. Looks at alive role distribution and returns
//   { winner: 'civilian' | 'infiltrator' | null, reason }
// `infiltrator` covers both Undercover and Mr. White surviving together.
// ----------------------------------------------------------------------------
export function checkWinCondition(playersMap) {
  const alive = Object.values(playersMap || {}).filter((p) => !p.eliminated);
  const civilians = alive.filter((p) => p.role === ROLE.CIVILIAN).length;
  const infiltrators = alive.filter(
    (p) => p.role === ROLE.UNDERCOVER || p.role === ROLE.MRWHITE,
  ).length;

  if (infiltrators === 0) return { winner: 'civilian', reason: 'All infiltrators eliminated' };
  if (civilians <= 1) return { winner: 'infiltrator', reason: 'Civilians reduced to one' };
  return { winner: null, reason: null };
}

// Scoring on a finished game.
export const POINTS = {
  CIVILIAN_WIN: 2,
  MRWHITE_WIN: 6,
  UNDERCOVER_WIN: 10,
  MRWHITE_GUESS_BONUS: 6, // already included in MRWHITE_WIN; kept for clarity
  JOYFOOL_BONUS: 4,
  DUELIST_WIN: 2,
  DUELIST_LOSS: -2,
};
