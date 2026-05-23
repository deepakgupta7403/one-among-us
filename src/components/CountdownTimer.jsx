import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import useCountdown from '../hooks/useCountdown';
import { sfx } from '../utils/sounds';

export default function CountdownTimer({ deadline, label, total }) {
  const { seconds, ms } = useCountdown(deadline);
  const lastTick = useRef(seconds);

  useEffect(() => {
    if (seconds !== lastTick.current && seconds <= 5 && seconds > 0) {
      sfx.tick();
    }
    lastTick.current = seconds;
  }, [seconds]);

  const denom = total ? total * 1000 : 30000;
  const ratio = Math.max(0, Math.min(1, ms / denom));
  const danger = seconds <= 5;

  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      {label && (
        <span className="text-[10px] xs:text-xs uppercase tracking-widest text-white/60">
          {label}
        </span>
      )}
      <div className="relative w-14 h-14 xs:w-16 xs:h-16 sm:w-20 sm:h-20">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" className="fill-none stroke-white/10" strokeWidth="8" />
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            className={danger ? 'fill-none stroke-red-400' : 'fill-none stroke-neon-purple'}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 44}
            strokeDashoffset={(1 - ratio) * 2 * Math.PI * 44}
            animate={{ strokeDashoffset: (1 - ratio) * 2 * Math.PI * 44 }}
            transition={{ duration: 0.25 }}
          />
        </svg>
        <motion.div
          key={seconds}
          initial={{ scale: 1.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`absolute inset-0 flex items-center justify-center font-display font-bold text-lg xs:text-xl sm:text-2xl ${
            danger ? 'text-red-400' : 'text-white'
          }`}
        >
          {seconds}
        </motion.div>
      </div>
    </div>
  );
}
