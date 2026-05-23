import { motion } from 'framer-motion';
import { sendReaction } from '../utils/gameLogic';

const REACTIONS = ['😂', '🚨', '😎', '🤔', '🔥', '🥷', '💀', '👀'];

export default function ReactionBar({ code, uid }) {
  if (!code || !uid) return null;
  return (
    <div className="flex items-center gap-1 sm:gap-2 justify-center flex-wrap rounded-full bg-ink-900/70 backdrop-blur-md border border-white/10 px-2 py-1.5">
      {REACTIONS.map((emoji) => (
        <motion.button
          key={emoji}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9, rotate: 8 }}
          onClick={() => sendReaction(code, uid, emoji)}
          className="w-9 h-9 xs:w-10 xs:h-10 sm:w-11 sm:h-11 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-lg xs:text-xl"
        >
          {emoji}
        </motion.button>
      ))}
    </div>
  );
}
