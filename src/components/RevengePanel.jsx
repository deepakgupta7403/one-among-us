import { motion } from 'framer-motion';
import Button from './Button';
import GlowCard from './GlowCard';
import CountdownTimer from './CountdownTimer';
import { submitRevenge } from '../utils/gameLogic';
import { alivePlayers } from '../utils/helpers';

export default function RevengePanel({ code, room, user }) {
  const pending = room.pending;
  const isYou = pending?.who === user?.uid;
  const revenger = room.players?.[pending?.who];
  const targets = alivePlayers(room).filter((p) => p.id !== pending?.who);

  return (
    <GlowCard animated className="p-5 sm:p-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: [0, -8, 8, 0] }}
        transition={{ duration: 0.6 }}
        className="text-6xl mb-2"
      >
        🗡️
      </motion.div>
      <h3 className="font-display font-extrabold text-2xl text-white mb-1">
        Revenge!
      </h3>
      <p className="text-white/70 mb-4">
        {isYou
          ? 'Pick someone to drag down with you.'
          : `${revenger?.name || 'The Revenger'} is choosing their target...`}
      </p>

      <div className="flex justify-center mb-4">
        <CountdownTimer deadline={room.phaseEndsAt} label="Pick" total={20} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {targets.map((p) => (
          <Button
            key={p.id}
            variant="danger"
            onClick={() => isYou && submitRevenge(code, user.uid, p.id)}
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
