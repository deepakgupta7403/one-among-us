import { useState } from 'react';
import { motion } from 'framer-motion';
import Button from './Button';
import GlowCard from './GlowCard';
import CountdownTimer from './CountdownTimer';
import { submitMrWhiteGuess } from '../utils/gameLogic';

export default function MrWhiteGuessPanel({ code, room, user }) {
  const pending = room.pending;
  const isYou = pending?.who === user?.uid;
  const target = room.players?.[pending?.who];
  const [guess, setGuess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    try {
      await submitMrWhiteGuess(code, user.uid, guess);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <GlowCard animated className="p-5 sm:p-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: [0, -8, 8, 0] }}
        transition={{ duration: 0.6 }}
        className="text-6xl mb-3"
      >
        🎭
      </motion.div>
      <h3 className="font-display font-extrabold text-2xl text-white mb-1">
        Mr. White's last chance
      </h3>
      <p className="text-white/70 mb-4">
        <span className="text-neon-orange font-bold">{target?.name}</span> was voted out as Mr.
        White — guess the civilian word to win the round!
      </p>

      <div className="flex justify-center mb-4">
        <CountdownTimer deadline={room.phaseEndsAt} label="Guess" total={30} />
      </div>

      {isYou ? (
        <>
          <input
            value={guess}
            onChange={(e) => setGuess(e.target.value.slice(0, 30))}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Type your guess..."
            maxLength={30}
            autoFocus
            className="w-full bg-ink-800 border border-white/10 rounded-2xl px-4 py-3 text-white text-center font-display font-bold text-xl placeholder-white/30 focus:border-neon-purple focus:outline-none focus:ring-2 focus:ring-neon-purple/40 mb-3"
          />
          <Button fullWidth size="lg" onClick={submit} loading={submitting} disabled={!guess.trim()}>
            🎯 Submit guess
          </Button>
          <p className="text-xs text-white/40 mt-2">
            Correct → you win the round (+6). Wrong → you're out.
          </p>
        </>
      ) : (
        <p className="text-white/60">
          {target?.name} is thinking very, very hard right now... 🧠
        </p>
      )}
    </GlowCard>
  );
}
