import { motion } from 'framer-motion';
import Button from './Button';
import GlowCard from './GlowCard';
import CountdownTimer from './CountdownTimer';
import PlayerCard from './PlayerCard';
import { startVoting, skipDiscussion } from '../utils/gameLogic';
import { playersArray, isHost } from '../utils/helpers';

export default function DiscussionPanel({ code, room, user }) {
  const youAreHost = isHost(room, user?.uid);
  const players = playersArray(room);
  const total = room.settings?.discussionSeconds || 45;

  return (
    <GlowCard animated className="p-4 xs:p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-3 min-w-0">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] xs:text-xs uppercase tracking-widest text-white/40">Discussion</div>
          <h3 className="font-display font-bold text-base xs:text-lg sm:text-xl text-white truncate">
            Argue. Accuse. Defend. 🎤
          </h3>
        </div>
        <CountdownTimer deadline={room.phaseEndsAt} label="Talk" total={total} />
      </div>
      <p className="text-white/60 text-sm mb-4">
        Talk over voice/in-person and figure out who's sus. Voting starts when time runs out — or
        the host can skip ahead.
      </p>

      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2 mb-3"
      >
        {players.map((p) => (
          <PlayerCard
            key={p.id}
            player={p}
            isHost={p.id === room.hostId}
            isYou={p.id === user?.uid}
            reactionEmoji={room.reactions?.[p.id]?.emoji}
          />
        ))}
      </motion.div>

      <div className="text-xs uppercase tracking-widest text-white/40 mb-1">Clues this round</div>
      <div className="space-y-1.5">
        {players
          .filter((p) => room.clues?.[p.id])
          .map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5 border border-white/10"
            >
              <span className="text-xl">{p.emoji}</span>
              <span className="font-semibold text-white">{p.name}:</span>
              <span className="text-white/80 italic">"{room.clues[p.id].text}"</span>
            </div>
          ))}
      </div>

      {youAreHost && (
        <Button fullWidth size="md" variant="ghost" className="mt-4" onClick={() => startVoting(code)}>
          ⏭ Skip to voting
        </Button>
      )}
    </GlowCard>
  );
}
