import { motion } from 'framer-motion';
import clsx from '../utils/clsx';
import { SPECIAL } from '../utils/roles';

export default function PlayerCard({
  player,
  isHost,
  isYou,
  isCurrentTurn,
  selected,
  onClick,
  showScore,
  reactionEmoji,
  isMrMeme,
}) {
  const offline = player.lastSeen === 0;
  const specials = player.specials || [];
  const isGhost = player.eliminated && specials.includes(SPECIAL.GHOST);

  return (
    <motion.button
      layout
      whileHover={onClick ? { scale: 1.04, y: -2 } : undefined}
      whileTap={onClick ? { scale: 0.97 } : undefined}
      onClick={onClick}
      disabled={!onClick}
      className={clsx(
        'relative w-full min-w-0 text-left rounded-2xl p-2.5 xs:p-3 sm:p-4 border transition-colors',
        'flex items-center gap-2 xs:gap-3',
        selected
          ? 'border-neon-orange bg-neon-orange/10 shadow-glow-orange'
          : isCurrentTurn
          ? 'border-neon-blue bg-neon-blue/10 shadow-glow-blue animate-pulse'
          : 'border-white/10 bg-white/5 hover:bg-white/10',
        player.eliminated && !isGhost && 'opacity-50 grayscale',
        isGhost && 'opacity-80',
        onClick ? 'cursor-pointer' : 'cursor-default',
      )}
    >
      <div className="relative shrink-0">
        <div className="w-10 h-10 xs:w-11 xs:h-11 sm:w-12 sm:h-12 rounded-full bg-desi-grad flex items-center justify-center text-xl xs:text-2xl shadow-glow">
          {player.emoji || '🕵️'}
        </div>
        {offline && (
          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-red-500 border-2 border-ink-900" />
        )}
        {!offline && !player.eliminated && (
          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-ink-900" />
        )}
        {player.shield && (
          <span className="absolute -top-1 -left-1 text-sm" title="Shielded">
            🛡️
          </span>
        )}
        {player.cursed && (
          <span className="absolute -top-1 -right-1 text-sm" title="Cursed">
            🌶️
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0 overflow-hidden">
        <div className="flex items-center gap-1 xs:gap-1.5 flex-wrap">
          <span className="font-display font-bold text-white truncate text-sm xs:text-base max-w-full">
            {player.name}
          </span>
          {isHost && <Tag color="orange">host</Tag>}
          {isYou && <Tag color="blue">you</Tag>}
          {isGhost && <Tag color="purple">👻</Tag>}
          {!isGhost && player.eliminated && <Tag color="red">out</Tag>}
          {isMrMeme && <Tag color="orange">🤡</Tag>}
        </div>
        {showScore && (
          <div className="text-xs xs:text-sm text-white/60">Score: {player.score || 0}</div>
        )}
      </div>
      {reactionEmoji && (
        <motion.span
          initial={{ scale: 0, y: 20 }}
          animate={{ scale: 1.2, y: 0 }}
          exit={{ scale: 0 }}
          className="text-2xl xs:text-3xl shrink-0"
        >
          {reactionEmoji}
        </motion.span>
      )}
      {isCurrentTurn && (
        <motion.span
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-xl xs:text-2xl shrink-0"
        >
          🎤
        </motion.span>
      )}
    </motion.button>
  );
}

function Tag({ color, children }) {
  const colors = {
    orange: 'bg-neon-orange/20 text-neon-orange',
    blue: 'bg-neon-blue/20 text-neon-blue',
    purple: 'bg-purple-500/20 text-purple-200',
    red: 'bg-red-500/20 text-red-300',
  };
  return (
    <span className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${colors[color]}`}>
      {children}
    </span>
  );
}
