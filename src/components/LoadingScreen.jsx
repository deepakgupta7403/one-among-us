import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LOADING_MESSAGES, randomLine } from '../data/funMessages';

export default function LoadingScreen({ message }) {
  const [line, setLine] = useState(message || randomLine(LOADING_MESSAGES));

  useEffect(() => {
    if (message) return undefined;
    const id = setInterval(() => setLine(randomLine(LOADING_MESSAGES)), 1800);
    return () => clearInterval(id);
  }, [message]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
        className="w-16 h-16 rounded-full border-4 border-neon-purple/30 border-t-neon-purple"
      />
      <motion.p
        key={line}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-lg text-white/80"
      >
        {line}
      </motion.p>
    </div>
  );
}
