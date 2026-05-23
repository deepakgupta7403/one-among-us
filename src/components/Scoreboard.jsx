import { motion } from 'framer-motion';
import { playersArray } from '../utils/helpers';

export default function Scoreboard({ room, youId }) {
  const players = playersArray(room).sort((a, b) => (b.score || 0) - (a.score || 0));
  const max = players[0]?.score || 1;

  return (
    <div className="rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 p-4 sm:p-6 lg:p-8">
      <h3 className="font-display font-bold text-xl lg:text-2xl text-white mb-4 flex items-center gap-2">
        🏆 Scoreboard
      </h3>
      <div className="space-y-2 sm:space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 2xl:grid-cols-3">
        {players.map((p, idx) => {
          const score = p.score || 0;
          const ratio = max > 0 ? score / max : 0;
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="relative flex items-center gap-3 p-3 rounded-2xl bg-white/5"
            >
              <div className="w-8 text-center font-display font-bold text-lg text-white/60">
                {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
              </div>
              <div className="w-10 h-10 rounded-full bg-desi-grad flex items-center justify-center text-xl">
                {p.emoji || '🕵️'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-white truncate">{p.name}</span>
                  {p.id === youId && (
                    <span className="text-[10px] uppercase tracking-wider bg-neon-blue/20 text-neon-blue px-1.5 py-0.5 rounded">
                      you
                    </span>
                  )}
                </div>
                <div className="mt-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${ratio * 100}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full bg-desi-grad"
                  />
                </div>
              </div>
              <div className="font-display font-extrabold text-2xl bg-desi-grad bg-clip-text text-transparent">
                {score}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
