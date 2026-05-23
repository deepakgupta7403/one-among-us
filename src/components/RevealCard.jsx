import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { sfx } from '../utils/sounds';
import {
  randomLine,
  IMPOSTER_CAUGHT_LINES,
  IMPOSTER_WON_LINES,
  CIVILIAN_WIN_LINES,
} from '../data/funMessages';
import { ROLE } from '../utils/roles';

export default function RevealCard({ result, words, yourRole, players }) {
  useEffect(() => {
    if (!result) return;
    sfx.reveal();
    const youWon =
      (result.winner === 'civilian' && yourRole === ROLE.CIVILIAN) ||
      (result.winner === 'infiltrator' &&
        (yourRole === ROLE.UNDERCOVER || yourRole === ROLE.MRWHITE)) ||
      (result.winner === 'mrwhite' && yourRole === ROLE.MRWHITE);
    setTimeout(() => (youWon ? sfx.winner() : sfx.loser()), 600);
  }, [result, yourRole]);

  if (!result) return null;

  const winner = result.winner;
  const isCiv = winner === 'civilian';
  const isMW = winner === 'mrwhite';
  const isInf = winner === 'infiltrator';

  const headline = isCiv
    ? randomLine([...CIVILIAN_WIN_LINES, ...IMPOSTER_CAUGHT_LINES])
    : isMW
    ? 'Mr. White ne game palat di 🥷'
    : isInf
    ? randomLine(IMPOSTER_WON_LINES)
    : result.summary?.notes?.slice(-1)[0] || 'Round chal raha hai...';

  const title = isCiv
    ? 'Civilians win!'
    : isMW
    ? 'Mr. White wins!'
    : isInf
    ? 'Infiltrators win!'
    : 'Round update';

  const emoji = isCiv ? '🎉' : isMW ? '🥷' : isInf ? '😎' : '👀';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, rotateX: -25 }}
      animate={{ opacity: 1, scale: 1, rotateX: 0 }}
      transition={{ type: 'spring', stiffness: 180, damping: 16 }}
      className="rounded-3xl p-6 sm:p-8 bg-white/5 backdrop-blur-md border border-white/10 shadow-card text-center"
    >
      <motion.div
        initial={{ rotate: -10, scale: 0 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.2 }}
        className="text-6xl mb-3"
      >
        {emoji}
      </motion.div>
      <h2 className="font-display font-extrabold text-3xl sm:text-4xl bg-desi-grad bg-clip-text text-transparent mb-2">
        {title}
      </h2>
      <p className="text-white/80 text-lg mb-5">{headline}</p>

      {words && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 mt-4">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="rounded-2xl p-4 bg-emerald-500/10 border border-emerald-400/30"
          >
            <div className="text-xs uppercase tracking-widest text-emerald-300/80">Civilian word</div>
            <div className="font-display font-bold text-2xl text-emerald-300">{words.civilian}</div>
          </motion.div>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="rounded-2xl p-4 bg-pink-500/10 border border-pink-400/30"
          >
            <div className="text-xs uppercase tracking-widest text-pink-300/80">Undercover word</div>
            <div className="font-display font-bold text-2xl text-pink-300">{words.undercover}</div>
          </motion.div>
        </div>
      )}

      {/* Identify the infiltrators */}
      {players && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.75 }}
          className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
        >
          {Object.entries(players)
            .filter(([, p]) => p.role === ROLE.UNDERCOVER || p.role === ROLE.MRWHITE)
            .map(([id, p]) => (
              <div key={id} className="rounded-2xl p-3 bg-white/5 border border-white/10 flex items-center gap-2">
                <span className="text-2xl">{p.emoji}</span>
                <div className="flex-1 text-left">
                  <div className="font-display font-bold text-white">{p.name}</div>
                  <div className="text-xs text-white/60">
                    {p.role === ROLE.UNDERCOVER ? '🥷 Undercover' : '🎭 Mr. White'}
                  </div>
                </div>
              </div>
            ))}
        </motion.div>
      )}

      {/* Show notes from the round (Boomerangs, Lovers, Shields, etc.) */}
      {result.summary?.notes?.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-4 text-left space-y-1 bg-white/5 rounded-2xl p-3 border border-white/10"
        >
          {result.summary.notes.map((n, i) => (
            <div key={i} className="text-sm text-white/80">
              • {n}
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
