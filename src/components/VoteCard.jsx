import { motion } from 'framer-motion';
import clsx from '../utils/clsx';

export default function VoteCard({ player, selected, votes, clue, onClick, disabled }) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.03, y: -2 } : undefined}
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'relative w-full min-w-0 text-left rounded-2xl p-3 xs:p-4 border-2 transition-all',
        selected
          ? 'border-neon-pink bg-neon-pink/15 shadow-glow'
          : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/30',
        disabled && 'opacity-60 cursor-not-allowed',
      )}
    >
      <div className="flex items-center gap-2 xs:gap-3 min-w-0">
        <div className="shrink-0 w-10 h-10 xs:w-12 xs:h-12 rounded-full bg-cyber-grad flex items-center justify-center text-xl xs:text-2xl">
          {player.emoji || '🕵️'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-display font-bold text-white truncate text-sm xs:text-base">
            {player.name}
          </div>
          {clue && (
            <div className="text-xs xs:text-sm text-white/70 italic truncate">"{clue}"</div>
          )}
        </div>
        {typeof votes === 'number' && votes > 0 && (
          <div className="shrink-0 text-xl xs:text-2xl font-display font-bold text-neon-orange tabular-nums">
            {votes}
          </div>
        )}
      </div>
    </motion.button>
  );
}
