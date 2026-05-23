import { motion } from 'framer-motion';
import Button from './Button';
import GlowCard from './GlowCard';
import CountdownTimer from './CountdownTimer';
import { resolveTiebreak } from '../utils/gameLogic';

export default function TiebreakPanel({ code, room, user }) {
  const pending = room.pending;
  const isYou = pending?.who === user?.uid;
  const goddess = room.players?.[pending?.who];
  const candidates = (pending?.candidates || [])
    .map((id) => ({ id, ...room.players?.[id] }))
    .filter((p) => p.name);

  return (
    <GlowCard animated className="p-5 sm:p-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: [0, -8, 8, 0] }}
        transition={{ duration: 0.6 }}
        className="text-6xl mb-2"
      >
        ⚖️
      </motion.div>
      <h3 className="font-display font-extrabold text-2xl text-white mb-1">
        Vote tied — Goddess decides
      </h3>
      <p className="text-white/70 mb-4">
        {isYou
          ? 'You are the Goddess of Justice. Pick who goes out.'
          : `${goddess?.name || 'The Goddess'} is choosing who goes out...`}
      </p>

      <div className="flex justify-center mb-4">
        <CountdownTimer deadline={room.phaseEndsAt} label="Decide" total={20} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {candidates.map((p) => (
          <Button
            key={p.id}
            variant="ghost"
            onClick={() => isYou && resolveTiebreak(code, p.id)}
            disabled={!isYou}
            fullWidth
          >
            <span className="text-2xl mr-1">{p.emoji}</span> {p.name}
          </Button>
        ))}
      </div>
    </GlowCard>
  );
}
