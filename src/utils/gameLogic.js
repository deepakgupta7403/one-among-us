import {
  ref,
  set,
  update,
  get,
  serverTimestamp,
  onDisconnect,
  runTransaction,
  remove,
} from 'firebase/database';
import { db } from '../firebase/config';
import { generateRoomCode, shuffle, playersArray, pickRandom } from './helpers';
import { getRandomPair } from '../data/wordPacks';
import {
  assignRoles,
  pickMrMeme,
  checkWinCondition,
  ROLE,
  SPECIAL,
  POINTS,
} from './roles';

// ============================================================================
// Firebase RTDB schema (`/rooms/{code}`):
// {
//   code, hostId, createdAt,
//   status: 'lobby'|'playing'|'ended',
//   phase: 'lobby'|'clues'|'discussion'|'voting'|'tiebreak'
//        |'mrwhite_guess'|'revenge'|'vendor_pick'|'reveal'|'scoreboard'|'ended',
//   round, turnIndex, turnOrder,
//   phaseEndsAt,
//   settings: {
//     pack, clueRounds, clueSeconds, voteSeconds, discussionSeconds,
//     undercoverCount, mrWhiteCount, specialRoles: { [SPECIAL]: bool },
//   },
//
//   // Per-game (assigned at startRound)
//   words: { civilian, undercover, packName },
//   loverPair: [uid, uid] | null,
//   duelistPair: [uid, uid] | null,
//   firstEliminationUid: uid | null,
//   mrMemeUid: uid | null,        // re-rolled each clue phase
//   pending: { type, who, ... }   // current blocking decision (Goddess/Mr.White/Revenger/Vendor)
//
//   players: {
//     [uid]: {
//       name, emoji, joinedAt, lastSeen, score,
//       role: 'civilian'|'undercover'|'mrwhite',
//       specials: [string],
//       eliminated: bool,
//       shield: bool, cursed: bool, boomerangUsed: bool,
//     }
//   },
//
//   clues:     { [uid]: { text, ts } },
//   votes:     { [uid]: targetUid },
//   reactions: { [uid]: { emoji, ts } },
//
//   lastResult: { winner, summary, ... }
// }
// ============================================================================

const ANIMAL_EMOJIS = ['🕵️', '🦊', '🐯', '🐼', '🦁', '🐸', '🦄', '🐵', '🐧', '🦝', '🐨', '🐰'];

function roomRef(code) {
  return ref(db, `rooms/${code}`);
}

// ---------------------------------------------------------------------------
// Lifecycle: create, join, leave, presence
// ---------------------------------------------------------------------------
export async function createRoom({ user, nickname, settings }) {
  if (!db) throw new Error('Firebase not configured');

  let code;
  for (let i = 0; i < 6; i += 1) {
    code = generateRoomCode(5);
    const existing = await get(roomRef(code));
    if (!existing.exists()) break;
  }

  const payload = {
    code,
    hostId: user.uid,
    createdAt: serverTimestamp(),
    status: 'lobby',
    phase: 'lobby',
    round: 0,
    settings: defaultSettings(settings),
    players: {
      [user.uid]: makePlayer(nickname),
    },
  };

  await set(roomRef(code), payload);
  attachPresence(code, user.uid, true);
  return code;
}

export async function joinRoom({ code, user, nickname }) {
  if (!db) throw new Error('Firebase not configured');
  const snap = await get(roomRef(code));
  if (!snap.exists()) throw new Error('Room not found, bhai check the code');
  const room = snap.val();
  if (room.status === 'playing' && !room.players?.[user.uid]) {
    throw new Error('Game already started in this room');
  }
  const count = Object.keys(room.players || {}).length;
  if (count >= 20 && !room.players?.[user.uid]) throw new Error('Room full (max 20)');

  await update(ref(db, `rooms/${code}/players/${user.uid}`), {
    name: nickname,
    joinedAt: room.players?.[user.uid]?.joinedAt || serverTimestamp(),
    eliminated: false,
    score: room.players?.[user.uid]?.score || 0,
    emoji: room.players?.[user.uid]?.emoji || pickRandom(ANIMAL_EMOJIS),
  });
  attachPresence(code, user.uid, false);
  return code;
}

function makePlayer(name) {
  return {
    name,
    joinedAt: serverTimestamp(),
    eliminated: false,
    score: 0,
    emoji: pickRandom(ANIMAL_EMOJIS),
  };
}

function defaultSettings(s = {}) {
  return {
    pack: s.pack || 'bollywood',
    clueRounds: s.clueRounds ?? 2,
    voteSeconds: s.voteSeconds ?? 30,
    clueSeconds: s.clueSeconds ?? 20,
    discussionSeconds: s.discussionSeconds ?? 45,
    undercoverCount: s.undercoverCount ?? 1,
    mrWhiteCount: s.mrWhiteCount ?? 0,
    specialRoles: s.specialRoles || {},
  };
}

export function attachPresence(code, uid, isHost) {
  if (!db) return;
  const playerRef = ref(db, `rooms/${code}/players/${uid}`);
  update(playerRef, { lastSeen: serverTimestamp() }).catch(() => {});
  onDisconnect(ref(db, `rooms/${code}/players/${uid}/lastSeen`)).set(0).catch(() => {});
  if (isHost) {
    onDisconnect(ref(db, `rooms/${code}/hostId`)).remove().catch(() => {});
  }
}

export async function migrateHostIfMissing(code) {
  await runTransaction(roomRef(code), (room) => {
    if (!room) return room;
    const players = room.players || {};
    if (room.hostId && players[room.hostId]) return room;
    const next = Object.entries(players)
      .sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0))[0];
    if (next) room.hostId = next[0];
    return room;
  });
}

export async function leaveRoom(code, uid) {
  if (!db) return;
  await remove(ref(db, `rooms/${code}/players/${uid}`));
  await migrateHostIfMissing(code);
}

export async function updateSettings(code, settings) {
  // Merge into existing settings; deep-merge specialRoles.
  await runTransaction(roomRef(code), (room) => {
    if (!room) return room;
    room.settings = { ...room.settings, ...settings };
    if (settings.specialRoles) {
      room.settings.specialRoles = { ...room.settings.specialRoles, ...settings.specialRoles };
    }
    return room;
  });
}

export async function sendReaction(code, uid, emoji) {
  await set(ref(db, `rooms/${code}/reactions/${uid}`), { emoji, ts: serverTimestamp() });
  setTimeout(() => {
    remove(ref(db, `rooms/${code}/reactions/${uid}`)).catch(() => {});
  }, 2500);
}

// ---------------------------------------------------------------------------
// Round start: assign roles, pick words, optional Mr. Meme + Vendor pick
// ---------------------------------------------------------------------------
export async function startRound(code) {
  const snap = await get(roomRef(code));
  if (!snap.exists()) throw new Error('Room missing');
  const room = snap.val();
  const players = playersArray(room);
  if (players.length < 3) throw new Error('Need at least 3 players, bhai');

  const settings = room.settings || {};
  const playerIds = players.map((p) => p.id);
  const pair = getRandomPair(settings.pack || 'bollywood');
  const assign = assignRoles(playerIds, settings);

  // Build per-player updates.
  const playerUpdates = {};
  Object.entries(assign.assignments).forEach(([uid, { role, specials }]) => {
    playerUpdates[`players/${uid}/role`] = role;
    playerUpdates[`players/${uid}/specials`] = specials;
    playerUpdates[`players/${uid}/eliminated`] = false;
    playerUpdates[`players/${uid}/shield`] = false;
    playerUpdates[`players/${uid}/cursed`] = false;
    playerUpdates[`players/${uid}/boomerangUsed`] = false;
  });

  const mrMemeOn = !!settings.specialRoles?.[SPECIAL.MRMEME];
  const vendorOn = !!assign.vendorId;

  const turnOrder = shuffle(playerIds);
  const clueSeconds = settings.clueSeconds || 20;

  const base = {
    ...playerUpdates,
    status: 'playing',
    round: (room.round || 0) + 1,
    words: { civilian: pair.civilian, undercover: pair.imposter, packName: pair.pack },
    loverPair: assign.loverPair,
    duelistPair: assign.duelistPair,
    firstEliminationUid: null,
    mrMemeUid: mrMemeOn ? pickMrMeme(playerStubsFromAssign(assign.assignments)) : null,
    turnOrder,
    turnIndex: 0,
    clues: null,
    votes: null,
    lastResult: null,
    pending: null,
  };

  if (vendorOn) {
    // Vendor decides Shield/Curse before clues start.
    base.phase = 'vendor_pick';
    base.phaseEndsAt = Date.now() + 20000;
    base.pending = { type: 'vendor_pick', who: assign.vendorId };
  } else {
    base.phase = 'clues';
    base.phaseEndsAt = Date.now() + clueSeconds * 1000;
  }

  await update(roomRef(code), base);
}

function playerStubsFromAssign(assignments) {
  // Helper to feed pickMrMeme — it expects { uid: { eliminated } }
  const out = {};
  Object.keys(assignments).forEach((id) => {
    out[id] = { eliminated: false };
  });
  return out;
}

// ---------------------------------------------------------------------------
// Clue phase
// ---------------------------------------------------------------------------
export async function submitClue(code, uid, text) {
  const trimmed = (text || '').trim().slice(0, 40);
  if (!trimmed) return;
  await set(ref(db, `rooms/${code}/clues/${uid}`), { text: trimmed, ts: serverTimestamp() });
}

export async function advanceTurn(code) {
  await runTransaction(roomRef(code), (room) => {
    if (!room || room.phase !== 'clues') return room;
    const order = room.turnOrder || [];
    const alive = room.players || {};
    let next = (room.turnIndex || 0) + 1;
    while (next < order.length && alive[order[next]]?.eliminated) next += 1;
    if (next >= order.length) {
      room.phase = 'discussion';
      room.phaseEndsAt = Date.now() + (room.settings?.discussionSeconds || 45) * 1000;
    } else {
      room.turnIndex = next;
      room.phaseEndsAt = Date.now() + (room.settings?.clueSeconds || 20) * 1000;
    }
    return room;
  });
}

export async function skipDiscussion(code) {
  await update(roomRef(code), {
    phase: 'voting',
    phaseEndsAt: Date.now() + (await get(roomRef(code))).val().settings.voteSeconds * 1000,
  });
}

export async function startVoting(code) {
  const snap = await get(roomRef(code));
  if (!snap.exists()) return;
  const room = snap.val();
  await update(roomRef(code), {
    phase: 'voting',
    phaseEndsAt: Date.now() + (room.settings?.voteSeconds || 30) * 1000,
    votes: null,
  });
}

// ---------------------------------------------------------------------------
// Voting + resolution
// ---------------------------------------------------------------------------
export async function castVote(code, voterId, targetId) {
  await set(ref(db, `rooms/${code}/votes/${voterId}`), targetId);
}

// Tally votes, applying Curses + Boomerang, returning [topId, isTie].
function tallyVotes(room) {
  const votes = room.votes || {};
  const players = room.players || {};
  const tally = {};

  Object.entries(votes).forEach(([voterId, targetId]) => {
    const voter = players[voterId];
    // Cursed votes don't count.
    if (voter?.cursed) return;
    // Ghosts can vote (they're "eliminated" but kept). Other eliminated cannot.
    if (voter?.eliminated && !(voter.specials || []).includes(SPECIAL.GHOST)) return;
    tally[targetId] = (tally[targetId] || 0) + 1;
  });

  // Find max + tied set.
  let max = 0;
  let topIds = [];
  Object.entries(tally).forEach(([id, count]) => {
    if (count > max) {
      max = count;
      topIds = [id];
    } else if (count === max && max > 0) {
      topIds.push(id);
    }
  });

  return { tally, topIds, max };
}

// Apply Boomerang: if the player about to be eliminated has Boomerang and hasn't
// used it, reflect — eliminate the highest-voting voter against them instead.
function applyBoomerang(room, topId, tally) {
  const target = room.players?.[topId];
  if (!target) return { topId, reflected: false };
  if (!(target.specials || []).includes(SPECIAL.BOOMERANG)) return { topId, reflected: false };
  if (target.boomerangUsed) return { topId, reflected: false };

  // Pick a voter who voted for them (highest by count, otherwise random).
  const voters = Object.entries(room.votes || {})
    .filter(([, t]) => t === topId)
    .map(([v]) => v);
  if (!voters.length) return { topId, reflected: false };

  // The reflected target: whichever of those voters has the most votes against
  // them in the tally; fallback random.
  voters.sort((a, b) => (tally[b] || 0) - (tally[a] || 0));
  return { topId: voters[0], reflected: true, originalTarget: topId };
}

export async function resolveVoting(code) {
  // Single transaction so two clients can't double-resolve.
  await runTransaction(roomRef(code), (room) => {
    if (!room || room.phase !== 'voting') return room;

    const { tally, topIds } = tallyVotes(room);
    const players = room.players || {};
    const summary = { tally, eliminated: [], notes: [] };

    // Helper to mark elimination + cascade Lovers.
    function eliminate(uid, note) {
      const p = players[uid];
      if (!p || p.eliminated) return;

      // Shield: cancels first elimination, consumed.
      if (p.shield) {
        p.shield = false;
        summary.notes.push(`🛡️ ${p.name}'s shield absorbed the elimination!`);
        return;
      }

      p.eliminated = true;
      summary.eliminated.push(uid);
      summary.notes.push(note || `${p.name} was eliminated.`);

      // First-ever elimination → Joy Fool bonus.
      if (!room.firstEliminationUid) {
        room.firstEliminationUid = uid;
        if ((p.specials || []).includes(SPECIAL.JOYFOOL)) {
          p.score = (p.score || 0) + POINTS.JOYFOOL_BONUS;
          summary.notes.push(`🃏 Joy Fool bonus: +${POINTS.JOYFOOL_BONUS} to ${p.name}`);
        }
      }

      // Duelist swap: if one duelist falls, the other gains.
      if (room.duelistPair && room.duelistPair.includes(uid)) {
        const otherId = room.duelistPair.find((id) => id !== uid);
        const other = players[otherId];
        if (other) {
          p.score = (p.score || 0) + POINTS.DUELIST_LOSS;
          other.score = (other.score || 0) + POINTS.DUELIST_WIN;
          summary.notes.push(`⚔️ Duelist score swap: ${other.name} +2, ${p.name} −2`);
          room.duelistPair = null; // resolved
        }
      }

      // Lovers cascade.
      if (room.loverPair && room.loverPair.includes(uid)) {
        const partnerId = room.loverPair.find((id) => id !== uid);
        const partner = players[partnerId];
        if (partner && !partner.eliminated) {
          summary.notes.push(`💞 ${partner.name} dies with their lover.`);
          eliminate(partnerId, `${partner.name} dies with their lover.`);
        }
      }
    }

    if (topIds.length === 0) {
      summary.notes.push('No votes cast — round skipped.');
      room.lastResult = { winner: null, summary };
      room.phase = 'reveal';
      room.phaseEndsAt = Date.now() + 6000;
      return room;
    }

    // Tie → Goddess of Justice picks (if alive). Otherwise no elimination.
    if (topIds.length > 1) {
      const goddessEntry = Object.entries(players).find(
        ([, p]) => !p.eliminated && (p.specials || []).includes(SPECIAL.GODDESS),
      );
      if (goddessEntry) {
        room.phase = 'tiebreak';
        room.pending = {
          type: 'tiebreak',
          who: goddessEntry[0],
          candidates: topIds,
        };
        room.phaseEndsAt = Date.now() + 20000;
        return room;
      }
      summary.notes.push('⚖️ Tied vote — no one eliminated.');
      room.lastResult = { winner: null, summary };
      room.phase = 'reveal';
      room.phaseEndsAt = Date.now() + 6000;
      return room;
    }

    // Clear winner of the vote — but check Boomerang first.
    const boom = applyBoomerang(room, topIds[0], tally);
    let targetId = boom.topId;
    if (boom.reflected) {
      const reflected = players[boom.originalTarget];
      if (reflected) reflected.boomerangUsed = true;
      summary.notes.push(`🪃 Boomerang! Votes bounce back onto ${players[targetId]?.name}.`);
    }

    const target = players[targetId];
    if (!target) {
      room.lastResult = { winner: null, summary };
      room.phase = 'reveal';
      room.phaseEndsAt = Date.now() + 6000;
      return room;
    }

    // Mr. White voted out → pause for the guess.
    if (target.role === ROLE.MRWHITE && !target.eliminated) {
      room.pending = {
        type: 'mrwhite_guess',
        who: targetId,
        civilianWord: room.words?.civilian,
      };
      room.phase = 'mrwhite_guess';
      room.phaseEndsAt = Date.now() + 30000;
      room.lastResult = { winner: null, summary };
      return room;
    }

    eliminate(targetId);

    // Revenger ability: if a freshly-eliminated player has Revenger, they pick
    // a second target. Pause for their decision.
    const revengerEntry = summary.eliminated.find((uid) =>
      (players[uid]?.specials || []).includes(SPECIAL.REVENGER),
    );
    if (revengerEntry) {
      room.pending = { type: 'revenge', who: revengerEntry };
      room.phase = 'revenge';
      room.phaseEndsAt = Date.now() + 20000;
      room.lastResult = { winner: null, summary };
      return room;
    }

    // No follow-ups → check win condition.
    const win = checkWinCondition(players);
    if (win.winner) {
      awardEndOfRound(room, win.winner);
      room.lastResult = { winner: win.winner, summary, reason: win.reason };
    } else {
      room.lastResult = { winner: null, summary };
    }
    room.phase = 'reveal';
    room.phaseEndsAt = Date.now() + 7000;
    return room;
  });
}

// Award scores when one side wins the round.
function awardEndOfRound(room, winner) {
  const players = room.players || {};
  Object.values(players).forEach((p) => {
    if (winner === 'civilian' && p.role === ROLE.CIVILIAN) {
      p.score = (p.score || 0) + POINTS.CIVILIAN_WIN;
    } else if (winner === 'infiltrator' && p.role === ROLE.UNDERCOVER) {
      p.score = (p.score || 0) + POINTS.UNDERCOVER_WIN;
    } else if (winner === 'infiltrator' && p.role === ROLE.MRWHITE) {
      p.score = (p.score || 0) + POINTS.MRWHITE_WIN;
    } else if (winner === 'mrwhite' && p.role === ROLE.MRWHITE) {
      p.score = (p.score || 0) + POINTS.MRWHITE_WIN;
    }
  });
}

// ---------------------------------------------------------------------------
// Pending-action resolvers (Goddess, Mr. White guess, Revenger, Vendor)
// ---------------------------------------------------------------------------
export async function resolveTiebreak(code, picked) {
  await runTransaction(roomRef(code), (room) => {
    if (!room || room.phase !== 'tiebreak') return room;
    const pending = room.pending;
    if (!pending || pending.type !== 'tiebreak') return room;
    if (!pending.candidates?.includes(picked)) return room;

    const players = room.players || {};
    const target = players[picked];
    if (!target) return room;

    const summary = room.lastResult?.summary || { tally: {}, eliminated: [], notes: [] };

    // Same elimination flow as the clear-winner case (but reuse logic by inlining).
    if (target.shield) {
      target.shield = false;
      summary.notes.push(`🛡️ ${target.name}'s shield absorbed the elimination!`);
      room.pending = null;
      const win = checkWinCondition(players);
      if (win.winner) {
        awardEndOfRound(room, win.winner);
        room.lastResult = { winner: win.winner, summary, reason: win.reason };
      } else {
        room.lastResult = { winner: null, summary };
      }
      room.phase = 'reveal';
      room.phaseEndsAt = Date.now() + 6000;
      return room;
    }

    target.eliminated = true;
    summary.eliminated.push(picked);
    summary.notes.push(`⚖️ Goddess chose: ${target.name} is out.`);

    if (target.role === ROLE.MRWHITE) {
      room.pending = {
        type: 'mrwhite_guess',
        who: picked,
        civilianWord: room.words?.civilian,
      };
      room.phase = 'mrwhite_guess';
      room.phaseEndsAt = Date.now() + 30000;
      room.lastResult = { winner: null, summary };
      return room;
    }

    // Cascade lovers / duelist swap inline.
    cascadeAfterElim(room, picked, summary);

    if ((target.specials || []).includes(SPECIAL.REVENGER)) {
      room.pending = { type: 'revenge', who: picked };
      room.phase = 'revenge';
      room.phaseEndsAt = Date.now() + 20000;
      room.lastResult = { winner: null, summary };
      return room;
    }

    room.pending = null;
    const win = checkWinCondition(players);
    if (win.winner) {
      awardEndOfRound(room, win.winner);
      room.lastResult = { winner: win.winner, summary, reason: win.reason };
    } else {
      room.lastResult = { winner: null, summary };
    }
    room.phase = 'reveal';
    room.phaseEndsAt = Date.now() + 7000;
    return room;
  });
}

function cascadeAfterElim(room, uid, summary) {
  const players = room.players || {};
  const p = players[uid];
  if (!p) return;
  if (!room.firstEliminationUid) {
    room.firstEliminationUid = uid;
    if ((p.specials || []).includes(SPECIAL.JOYFOOL)) {
      p.score = (p.score || 0) + POINTS.JOYFOOL_BONUS;
      summary.notes.push(`🃏 Joy Fool bonus: +${POINTS.JOYFOOL_BONUS} to ${p.name}`);
    }
  }
  if (room.duelistPair && room.duelistPair.includes(uid)) {
    const otherId = room.duelistPair.find((id) => id !== uid);
    const other = players[otherId];
    if (other) {
      p.score = (p.score || 0) + POINTS.DUELIST_LOSS;
      other.score = (other.score || 0) + POINTS.DUELIST_WIN;
      summary.notes.push(`⚔️ Duelist: ${other.name} +2, ${p.name} −2`);
      room.duelistPair = null;
    }
  }
  if (room.loverPair && room.loverPair.includes(uid)) {
    const partnerId = room.loverPair.find((id) => id !== uid);
    const partner = players[partnerId];
    if (partner && !partner.eliminated) {
      partner.eliminated = true;
      summary.eliminated.push(partnerId);
      summary.notes.push(`💞 ${partner.name} dies with their lover.`);
    }
  }
}

export async function submitMrWhiteGuess(code, uid, guess) {
  const trimmed = (guess || '').trim();
  await runTransaction(roomRef(code), (room) => {
    if (!room || room.phase !== 'mrwhite_guess') return room;
    const pending = room.pending;
    if (!pending || pending.type !== 'mrwhite_guess' || pending.who !== uid) return room;

    const players = room.players || {};
    const mw = players[uid];
    const summary = room.lastResult?.summary || { tally: {}, eliminated: [], notes: [] };
    const correct =
      trimmed.toLowerCase() === (room.words?.civilian || '').toLowerCase();

    if (correct) {
      // Mr. White wins instantly.
      summary.notes.push(`🥷 ${mw.name} guessed "${trimmed}" — correct! Mr. White wins!`);
      awardEndOfRound(room, 'mrwhite');
      room.lastResult = { winner: 'mrwhite', summary, reason: 'Mr. White guessed the word.' };
      room.pending = null;
      room.phase = 'reveal';
      room.phaseEndsAt = Date.now() + 9000;
      return room;
    }

    // Wrong guess → finalise elimination, continue.
    mw.eliminated = true;
    summary.eliminated.push(uid);
    summary.notes.push(`🥷 ${mw.name} guessed "${trimmed || '—'}" — wrong! They're out.`);
    cascadeAfterElim(room, uid, summary);

    // Revenger cascading on Mr. White is rare but legal.
    if ((mw.specials || []).includes(SPECIAL.REVENGER)) {
      room.pending = { type: 'revenge', who: uid };
      room.phase = 'revenge';
      room.phaseEndsAt = Date.now() + 20000;
      room.lastResult = { winner: null, summary };
      return room;
    }

    room.pending = null;
    const win = checkWinCondition(players);
    if (win.winner) {
      awardEndOfRound(room, win.winner);
      room.lastResult = { winner: win.winner, summary, reason: win.reason };
    } else {
      room.lastResult = { winner: null, summary };
    }
    room.phase = 'reveal';
    room.phaseEndsAt = Date.now() + 7000;
    return room;
  });
}

export async function submitRevenge(code, uid, targetId) {
  await runTransaction(roomRef(code), (room) => {
    if (!room || room.phase !== 'revenge') return room;
    const pending = room.pending;
    if (!pending || pending.type !== 'revenge' || pending.who !== uid) return room;
    const players = room.players || {};
    const target = players[targetId];
    if (!target || target.eliminated || targetId === uid) return room;

    const summary = room.lastResult?.summary || { tally: {}, eliminated: [], notes: [] };

    if (target.shield) {
      target.shield = false;
      summary.notes.push(`🛡️ ${target.name}'s shield blocked the revenge!`);
    } else {
      target.eliminated = true;
      summary.eliminated.push(targetId);
      summary.notes.push(`🗡️ Revenge: ${players[uid]?.name} drags ${target.name} down.`);
      cascadeAfterElim(room, targetId, summary);
    }

    room.pending = null;
    const win = checkWinCondition(players);
    if (win.winner) {
      awardEndOfRound(room, win.winner);
      room.lastResult = { winner: win.winner, summary, reason: win.reason };
    } else {
      room.lastResult = { winner: null, summary };
    }
    room.phase = 'reveal';
    room.phaseEndsAt = Date.now() + 7000;
    return room;
  });
}

export async function submitVendorPick(code, uid, { shieldId, curseId }) {
  await runTransaction(roomRef(code), (room) => {
    if (!room || room.phase !== 'vendor_pick') return room;
    const pending = room.pending;
    if (!pending || pending.type !== 'vendor_pick' || pending.who !== uid) return room;
    const players = room.players || {};
    if (shieldId && players[shieldId] && shieldId !== uid) {
      players[shieldId].shield = true;
    }
    if (curseId && players[curseId] && curseId !== uid && curseId !== shieldId) {
      players[curseId].cursed = true;
    }
    room.pending = null;
    room.phase = 'clues';
    room.phaseEndsAt = Date.now() + (room.settings?.clueSeconds || 20) * 1000;
    return room;
  });
}

// ---------------------------------------------------------------------------
// Round end + game lifecycle
// ---------------------------------------------------------------------------
export async function nextRoundOrEnd(code) {
  const snap = await get(roomRef(code));
  if (!snap.exists()) return;
  await update(roomRef(code), { phase: 'scoreboard', phaseEndsAt: 0 });
}

export async function continueAfterReveal(code) {
  // From reveal: if the round had a winner → scoreboard. Else clear votes/clues, next clue round.
  await runTransaction(roomRef(code), (room) => {
    if (!room) return room;
    const winner = room.lastResult?.winner;
    if (winner) {
      room.phase = 'scoreboard';
      room.phaseEndsAt = 0;
      return room;
    }
    // No winner yet — start another clue round with the same words/roles.
    const players = room.players || {};
    const newOrder = shuffle(
      Object.keys(players).filter((id) => !players[id].eliminated),
    );
    room.clues = null;
    room.votes = null;
    room.turnOrder = newOrder;
    room.turnIndex = 0;
    // Re-roll Mr. Meme spotlight for this clue round if enabled.
    if (room.settings?.specialRoles?.[SPECIAL.MRMEME]) {
      room.mrMemeUid = pickMrMeme(players);
    }
    room.phase = 'clues';
    room.phaseEndsAt = Date.now() + (room.settings?.clueSeconds || 20) * 1000;
    return room;
  });
}

export async function backToLobby(code) {
  await update(roomRef(code), {
    status: 'lobby',
    phase: 'lobby',
    round: 0,
    clues: null,
    votes: null,
    words: null,
    turnIndex: 0,
    turnOrder: null,
    phaseEndsAt: 0,
    lastResult: null,
    pending: null,
    loverPair: null,
    duelistPair: null,
    mrMemeUid: null,
    firstEliminationUid: null,
  });
  const snap = await get(roomRef(code));
  if (!snap.exists()) return;
  const players = snap.val().players || {};
  const updates = {};
  Object.keys(players).forEach((id) => {
    updates[`players/${id}/eliminated`] = false;
    updates[`players/${id}/score`] = 0;
    updates[`players/${id}/role`] = null;
    updates[`players/${id}/specials`] = null;
    updates[`players/${id}/shield`] = false;
    updates[`players/${id}/cursed`] = false;
    updates[`players/${id}/boomerangUsed`] = false;
  });
  await update(roomRef(code), updates);
}

export async function endGame(code) {
  await update(roomRef(code), { status: 'ended', phase: 'ended', phaseEndsAt: 0 });
}
